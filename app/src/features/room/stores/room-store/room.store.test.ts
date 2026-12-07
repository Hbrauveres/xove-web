import { act } from "@testing-library/react";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { aUser, installFakeApi, MY_CODE, someoneSharing } from "../../../../testing/fakes/api.fake";
import { lastRoom } from "../../../../testing/fakes/livekit.fake";
import { whenEventSourceOpens } from "../../../../testing/fakes/event-source.fake";
import { appConfig } from "@services/app-config-service";
import { RoomStore } from "./room.store";
import { SEAT_RETRY_MS } from "../../constants/room.constants";

const TEN_MINUTES = 10 * 60_000;

/** A fresh store over a fresh fake API and its event stream, opened, and closed when the test ends. */
function openStore(
  seat: { status: "in" } | { status: "waiting"; place: number } = { status: "in" },
  prepare: (server: ReturnType<typeof installFakeApi>) => void = () => undefined,
) {
  vi.useFakeTimers();
  const server = installFakeApi({ me: aUser({ name: "Henrique Brauveres", status: "MEMBER" }) });
  server.seat = seat;
  prepare(server);
  const store = new RoomStore("Henrique Brauveres");
  store.open();
  // Closed when the test ends, even when it fails before its own close: no listener outlives it.
  onTestFinished(() => store.close());
  return { server, store };
}

const calls = (server: ReturnType<typeof installFakeApi>, key: string) =>
  server.calls.filter((c) => `${c.method} ${c.path}` === key).length;

const settle = () => vi.advanceTimersByTimeAsync(0);

/** The fake API tells every stream how things are now, as the real one does after a change. */
const told = async (server: ReturnType<typeof installFakeApi>) => {
  act(() => server.tell());
  await settle();
};

/**
 * Holds the next request to `path`: the API answers at once (as things were then), but the
 * answer only arrives when the test lets it go.
 */
function holdNext(path: string) {
  const real = window.fetch;
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  let held = false;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const answer = real(input, init);
    if (!held && String(input) === path) {
      held = true;
      await gate;
    }
    return answer;
  });
  return release;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("the room's store: my seat", () => {
  it("asks for a seat once, then follows its place as the API tells it", async () => {
    const { server, store } = openStore({ status: "waiting", place: 2 });
    await settle();
    expect(store.getState().model.seat).toEqual({ status: "waiting", place: 2 });

    server.send("seat.updated", { status: "waiting", place: 1 });
    expect(store.getState().model.seat).toEqual({ status: "waiting", place: 1 });
    server.send("seat.updated", { status: "offered", until: "2026-12-04T20:01:00Z", seconds: 60 });
    expect(store.getState().model.seat).toMatchObject({ status: "offered", seconds: 60 });

    expect(calls(server, "POST /api/room/enter")).toBe(1);
  });

  it("asks nothing while nothing happens: ten minutes waiting, and ten in the room", async () => {
    const waiting = openStore({ status: "waiting", place: 2 });
    await settle();
    const asked = waiting.server.calls.length;
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);
    expect(waiting.server.calls.length).toBe(asked);
    waiting.store.close();

    const seated = openStore();
    await settle();
    await settle();
    const before = seated.server.calls.length;
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);
    expect(seated.server.calls.length).toBe(before);
  });

  it("leaves the queue on Cancel, even with a seat request on its way, and joins again after", async () => {
    const { server, store } = openStore({ status: "waiting", place: 2 });
    await settle();
    await store.cancel();
    server.send("seat.updated", { status: "out" });
    expect(store.getState().model.seat).toEqual({ status: "left" });
    expect(calls(server, "POST /api/room/cancel")).toBe(1);

    store.rejoin();
    await settle();
    expect(store.getState().model.seat).toEqual({ status: "waiting", place: 2 });
  });

  it("keeps Cancel when a seat request that left before it answers after", async () => {
    const { store } = openStore({ status: "waiting", place: 2 });
    const release = holdNext("/api/room/enter");
    await settle();

    const cancelled = store.cancel();
    release();
    await cancelled;
    await settle();

    expect(store.getState().model.seat).toEqual({ status: "left" });
  });

  it("starts nothing once closed, even when a request on its way answers after", async () => {
    const { server, store } = openStore({ status: "waiting", place: 2 });
    const release = holdNext("/api/room/enter");
    await settle();
    store.close();
    server.seat = { status: "in" };
    release();
    await settle();
    const asked = server.calls.length;

    await told(server);
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(server.calls.length).toBe(asked);
    expect(calls(server, "POST /api/livekit/token")).toBe(0);
  });

  it("tries again in a moment when the API can't be reached, and stops once it answers", async () => {
    // The stream stays silent: only the retry can ask again.
    const { server, store } = openStore({ status: "waiting", place: 3 }, (s) => {
      s.unreachableFor.set("POST /api/room/enter", 1);
      whenEventSourceOpens(null);
    });
    await settle();
    expect(store.getState().model.seatError).not.toBeNull();

    await vi.advanceTimersByTimeAsync(SEAT_RETRY_MS);
    expect(store.getState().model.seat).toEqual({ status: "waiting", place: 3 });
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);
    expect(calls(server, "POST /api/room/enter")).toBe(2);
  });
});

describe("the room's store: in the room", () => {
  it("names me from the video access, joins the video room with it, and shows the room the stream described", async () => {
    const { server, store } = openStore();
    server.streams = [someoneSharing("Marina", 2)];
    await settle();
    await settle();
    expect(store.getState().model.me).toBe(MY_CODE);
    expect(store.getState().model.names[MY_CODE]).toBe("Henrique Brauveres");
    expect(lastRoom().connectedWith?.token).toBe("test-token");
    expect(store.getState().model.streams?.map((s) => s.kind)).toEqual(["screen"]);
    expect(calls(server, "GET /api/streams")).toBe(0);
  });

  it("follows each change as an event: a stream starts, is renamed, ends", async () => {
    const { server, store } = openStore();
    await settle();
    await settle();
    const marina = someoneSharing("Marina", 2);
    const listed = () => (store.getState().model.streams ?? []).map((s) => s.personId);

    server.send("stream.updated", marina);
    expect(listed()).toEqual([marina.code]);
    server.send("person.changed", { code: marina.code, name: "Nina Souza", picture: null });
    expect(store.getState().model.names[marina.code]).toBe("Nina Souza");
    server.send("stream.ended", { code: marina.code, kind: "screen" });
    expect(listed()).toEqual([]);
  });

  it("shows my own new name once I rename myself", async () => {
    const { server, store } = openStore({ status: "in" }, (s) => {
      s.here = [{ code: MY_CODE, name: "Henrique", picture: null, since: "2026-10-29T10:00:00Z", mine: true }];
    });
    await settle();
    await settle();
    const me = store.getState().model.me;
    expect(me).toBeTruthy();

    server.send("person.changed", { code: MY_CODE, name: "Nina Souza", picture: null });

    expect(store.getState().model.names[me ?? ""]).toBe("Nina Souza");
    expect(store.myName).toBe("Nina Souza");
  });

  it("keeps the app's setting for the places, over what the API says", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ streamPlaces: 4 }));
    await appConfig.load();
    const { store } = openStore();
    await settle();
    await settle();
    expect(store.getState().model.places).toBe(4);
  });

  it("names me as the room does, even before the video access", async () => {
    const { server, store } = openStore();
    server.here = [{ code: MY_CODE, name: "Nina Souza", picture: null, since: "2026-10-29T10:00:00Z", mine: true }];
    server.failures.set("POST /api/livekit/token", { status: 503, body: { detail: "Video isn't set up." } });
    await settle();
    await told(server);

    expect(store.getState().model.me).toBe(MY_CODE);
    expect(store.getState().model.names[MY_CODE]).toBe("Nina Souza");
  });

  it("stops following and leaves the video room when closed", async () => {
    const { server, store } = openStore();
    await settle();
    store.close();
    const asked = server.calls.length;
    server.seated = false;
    await told(server);
    expect(server.calls.length).toBe(asked);
    expect(lastRoom().disconnected).toBe(true);
  });

  it("goes back to the queue and leaves the video room when the API forgot my seat and the room filled up", async () => {
    const { server, store } = openStore();
    await settle();
    const room = lastRoom();
    server.seated = false;
    server.seat = { status: "waiting", place: 1 };
    await told(server);
    await settle();
    expect(store.getState().model.seat).toEqual({ status: "waiting", place: 1 });
    expect(room.disconnected).toBe(true);
  });

  it("enters again once, with my video connection, when the API forgot my seat", async () => {
    const { server, store } = openStore();
    await settle();
    await settle();
    server.seated = false;
    await told(server);
    await settle();
    const enters = server.calls.filter((c) => c.path === "/api/room/enter");
    expect(enters.at(-1)?.body).toEqual({ participantSid: "PA_me" });
    expect(server.seated).toBe(true);

    const after = calls(server, "POST /api/room/enter");
    server.send("seats.updated", { total: 20, taken: 2, waiting: 0 });
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);
    expect(calls(server, "POST /api/room/enter")).toBe(after);
    expect(store.getState().model.seat).toEqual({ status: "in" });
  });
});

describe("the room's store: my streams at the API", () => {
  it("starts, changes and stops a stream", async () => {
    const { server, store } = openStore();
    await settle();
    const connection = { participantSid: "PA_me", trackSid: "TR_my_screen" };

    expect(await store.startStream("screen", connection, { quality: "1080p", mode: "smooth" })).toBe("ok");
    expect(store.getState().model.streams?.map((s) => s.kind)).toEqual(["screen"]);
    expect(await store.changeStreamSettings("screen", { quality: "720p", mode: "sharp" })).toBe(true);
    expect(await store.stopStream("screen")).toBe(true);
    expect(store.getState().model.streams).toEqual([]);
    expect(server.calls.map((c) => c.path)).toEqual(
      expect.arrayContaining(["/api/streams", "/api/streams/screen/settings", "/api/streams/screen/stop"]),
    );
  });

  it("is busy while a stream starts or stops, never while its settings change", async () => {
    const { store } = openStore();
    await settle();
    const connection = { participantSid: "PA_me", trackSid: "TR" };
    const starting = store.startStream("screen", connection, { quality: "1080p", mode: "smooth" });
    expect(store.getState().model.streamsBusy).toBe(true);
    await starting;
    const changing = store.changeStreamSettings("screen", { quality: "720p", mode: "sharp" });
    expect(store.getState().model.streamsBusy).toBe(false);
    expect(await changing).toBe(true);
    expect(store.getState().model.streamsBusy).toBe(false);
  });

  it("ends a stream at once when its sharer stops sending it, before the API says so", async () => {
    const { server, store } = openStore();
    const marina = someoneSharing("Marina", 2, "screen", undefined, new Date());
    server.streams = [marina];
    await settle();
    await settle();
    const room = lastRoom();
    room.join(marina.code, "Marina");
    room.publishScreen(marina.code);
    const listed = () => (store.getState().model.streams ?? []).map((s) => `${s.personId}:${s.kind}`);
    expect(listed()).toEqual([`${marina.code}:screen`]);
    // Marina stops: her screen leaves the video room; the API still lists it until its event comes.
    room.unpublish(marina.code, "screen_share");
    expect(listed()).toEqual([]);
    await told(server);
    expect(listed()).toEqual([]);
    // The API catches up, then she starts again: listed once more.
    server.send("stream.ended", { code: marina.code, kind: "screen" });
    room.publishScreen(marina.code);
    server.send("stream.updated", marina);
    expect(listed()).toEqual([`${marina.code}:screen`]);
  });

  it("keeps a stream the API lists before its video arrives: it's starting", async () => {
    const { server, store } = openStore();
    const marina = someoneSharing("Marina", 2, "screen", undefined, new Date());
    server.streams = [marina];
    await settle();
    await settle();
    lastRoom().join(marina.code, "Marina");
    expect((store.getState().model.streams ?? []).map((s) => s.personId)).toEqual([marina.code]);
  });

  it("says why a start failed, and whether the places are full", async () => {
    const { server, store } = openStore();
    await settle();
    server.failures.set("POST /api/streams", {
      status: 409,
      body: { detail: "The 6 places are taken.", reason: "full" },
    });

    expect(
      await store.startStream(
        "camera",
        { participantSid: "PA_me", trackSid: "TR" },
        { quality: "720p", mode: "smooth" },
      ),
    ).toBe("full");
    expect(store.getState().model).toMatchObject({ streamsError: "The 6 places are taken.", streamsBusy: false });
  });

  it("reports what's on my stage", async () => {
    const { server, store } = openStore();
    await settle();
    await store.reportWatching({ sharerCode: "P0000002", kind: "screen" });
    expect(server.myWatch).toEqual({ sharerCode: "P0000002", kind: "screen" });
  });
});
