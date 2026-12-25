import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { lastRoom } from "../../testing/fakes/livekit.fake";
import { connectedAdapter, shareScreen } from "../../testing/factories/video-room.factory";
import { stubVoiceLevels } from "../../testing/factories/audio.factory";
import { ACTIVITY_TICK_MS } from "./constants/livekit.constants";
import { LiveKitAdapter } from "./livekit.adapter";

const connected = connectedAdapter;

/**
 * A room where Marina and Rafa talk, Marina also sharing her screen. `speaks(on)` makes Marina's
 * voice sound or go quiet, and lets the measuring hear it.
 */
async function roomWithTwo({ suspended = false } = {}) {
  const voices = stubVoiceLevels({ suspended });
  const adapter = await connected();
  const room = lastRoom();
  room.join("P0000002", "Marina");
  room.join("P0000003", "Rafa");
  const marina = {} as MediaStreamTrack;
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  room.publishVoice("P0000002", marina);
  room.publishVoice("P0000003", {} as MediaStreamTrack);
  room.publishScreen("P0000002");
  const speaks = (on: boolean) => {
    voices.speak(marina, on);
    vi.advanceTimersByTime(on ? ACTIVITY_TICK_MS : ACTIVITY_TICK_MS * 20);
  };
  return { adapter, room, speaks };
}

describe("the connection", () => {
  it("joins with the access it's given, and says it's connected", async () => {
    const adapter = await connected();
    expect(lastRoom().connectedWith).toEqual({ url: "wss://video.test", token: "token" });
    expect(adapter.getState().connection).toBe("connected");
  });

  it("asks for each video at the real pixels it covers, so a scaled screen isn't sent a smaller copy", async () => {
    await connected();
    expect(lastRoom().options).toEqual({ adaptiveStream: { pixelDensity: "screen" }, dynacast: true });
  });

  it("says why the room can't be joined", () => {
    const adapter = new LiveKitAdapter();
    adapter.fail("You need a seat first.");
    expect(adapter.getState()).toMatchObject({ connection: "disconnected", error: "You need a seat first." });
  });

  it("says when the connection drops and LiveKit tries again", async () => {
    const adapter = await connected();
    lastRoom().emit("connectionStateChanged", "reconnecting");
    expect(adapter.getState().connection).toBe("reconnecting");
  });

  it("starts each room afresh, and ignores one that finishes joining after it was left", async () => {
    const adapter = await connected();
    lastRoom().join("P0000002", "Marina");
    const first = adapter.connect("wss://video.test", "late");
    adapter.disconnect();
    await first;

    expect(adapter.getState().others).toEqual([]);
    expect(adapter.getState().connection).not.toBe("connected");
  });

  it("stops hearing a room it left", async () => {
    const adapter = await connected();
    const room = lastRoom();
    adapter.disconnect();
    const before = adapter.getState();
    expect(before.connection).toBe("disconnected");

    room.join("P0000009", "Late");

    expect(room.disconnected).toBe(true);
    expect(adapter.getState()).toBe(before);
  });

  it("tells its listeners about each change, until they stop listening", async () => {
    const adapter = await connected();
    const listener = vi.fn();
    const stop = adapter.subscribe(listener);
    lastRoom().join("P0000002", "Marina");
    stop();
    lastRoom().join("P0000003", "Rafa");
    expect(listener).toHaveBeenCalled();
    const calls = listener.mock.calls.length;
    lastRoom().join("P0000004", "Ana");
    expect(listener).toHaveBeenCalledTimes(calls);
  });
});

describe("each event changes only what it's about", () => {
  it("a voice heard goes quiet: they stop talking once it has been silent for the hold", async () => {
    const { adapter, speaks } = await roomWithTwo();
    speaks(true);
    expect(adapter.getState().remote["P0000002"]?.speaking).toBe(true);
    speaks(false);
    expect(adapter.getState().remote["P0000002"]?.speaking).toBe(false);
  });

  it("a talking person keeps their entry when an event of theirs changes nothing", async () => {
    const { adapter, room, speaks } = await roomWithTwo();
    speaks(true);
    const before = adapter.getState().remote["P0000002"];

    room.muteVoice("P0000002", false);

    expect(adapter.getState().remote["P0000002"]).toBe(before);
  });

  it("hears nobody until the page's first click starts its sound, then follows the voices", async () => {
    const { adapter, speaks } = await roomWithTwo({ suspended: true });
    speaks(true);
    expect(adapter.getState().remote["P0000002"]?.speaking).toBe(false);

    await adapter.unlockAudio();
    speaks(true);

    expect(adapter.getState().remote["P0000002"]?.speaking).toBe(true);
  });

  it("someone starting to talk (their voice heard) changes only their talking state", async () => {
    const { adapter, speaks } = await roomWithTwo();
    const before = adapter.getState();

    speaks(true);

    const after = adapter.getState();
    expect(after.remote["P0000002"]?.speaking).toBe(true);
    expect(after.remote["P0000002"]?.screen).toBe(before.remote["P0000002"]?.screen);
    expect(after.remote["P0000003"]).toBe(before.remote["P0000003"]);
    expect(after.others).toBe(before.others);
  });

  it("someone's camera starting changes only their entry", async () => {
    const { adapter, room } = await roomWithTwo();
    const before = adapter.getState();

    room.publishCamera("P0000003");

    const after = adapter.getState();
    expect(after.remote["P0000003"]?.camera).toBeDefined();
    expect(after.remote["P0000002"]).toBe(before.remote["P0000002"]);
    expect(after.others).toBe(before.others);
  });

  it("someone joining adds them to the people and the presence, and leaves the rest alone", async () => {
    const { adapter, room } = await roomWithTwo();
    const before = adapter.getState();

    room.join("P0000005", "Bruno");

    const after = adapter.getState();
    expect(after.others.map((p) => p.name)).toEqual(["Marina", "Rafa", "Bruno"]);
    expect(after.presence.at(-1)).toMatchObject({ kind: "joined", identity: "P0000005" });
    expect(after.remote).toBe(before.remote);
  });

  it("someone leaving takes only them out", async () => {
    const { adapter, room } = await roomWithTwo();
    const rafa = adapter.getState().remote["P0000003"];

    room.leave("P0000002");

    const after = adapter.getState();
    expect(after.remote["P0000002"]).toBeUndefined();
    expect(after.remote["P0000003"]).toBe(rafa);
    expect(after.presence.at(-1)).toMatchObject({ kind: "left", identity: "P0000002" });
  });

  it("a voice muted by its person stops showing them talking", async () => {
    const { adapter, room, speaks } = await roomWithTwo();
    speaks(true);

    room.muteVoice("P0000002", true);

    expect(adapter.getState().remote["P0000002"]).toMatchObject({ hasVoice: false, speaking: false });
  });
});

describe("events about what people send", () => {
  it("someone stopping their screen takes it out of their entry only", async () => {
    const { adapter, room } = await roomWithTwo();
    const rafa = adapter.getState().remote["P0000003"];

    room.unpublish("P0000002", "screen_share");

    expect(adapter.getState().remote["P0000002"]?.screen).toBeUndefined();
    expect(adapter.getState().remote["P0000003"]).toBe(rafa);
  });

  it("a voice unmuted by its person can show them talking again", async () => {
    const { adapter, room, speaks } = await roomWithTwo();
    room.muteVoice("P0000002", true);

    room.muteVoice("P0000002", false);
    speaks(true);

    expect(adapter.getState().remote["P0000002"]).toMatchObject({ hasVoice: true, speaking: true });
  });

  it("reads a sharer's picture size when asked, as it changes", async () => {
    const { adapter, room } = await roomWithTwo();
    const screen = adapter.getState().remote["P0000002"]!.screen!;

    room.screenPublication("P0000002")!.dimensions = { width: 1280, height: 720 };

    expect(screen.height).toBe(720);
  });

  it("my share ended from the browser's own bar shows I'm no longer sharing", async () => {
    const adapter = await connected();
    await shareScreen(adapter, false);
    expect(adapter.getState().publishing.screen).toBe(true);

    lastRoom().browserStopsMyShare();

    expect(adapter.getState().publishing.screen).toBe(false);
  });
});

describe("the page's sound", () => {
  it("says while the browser holds the room's sound back, until the page's first click lets it play", async () => {
    const adapter = await connected();
    expect(adapter.getState().soundHeld).toBe(false);

    lastRoom().holdSound();
    expect(adapter.getState().soundHeld).toBe(true);

    await act(async () => {
      adapter.unlockAudio();
    });
    expect(adapter.getState().soundHeld).toBe(false);
  });

  it("asks the browser to play sound until it does", async () => {
    const adapter = await connected();
    const room = lastRoom() as unknown as { startAudio: ReturnType<typeof vi.fn>; canPlaybackAudio?: boolean };
    room.startAudio.mockClear();

    adapter.unlockAudio();
    room.canPlaybackAudio = true;
    adapter.unlockAudio();

    expect(room.startAudio).toHaveBeenCalledTimes(1);
  });
});
