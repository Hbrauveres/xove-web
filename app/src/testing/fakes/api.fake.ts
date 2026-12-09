import { commentRoute, type StoredComment } from "./comment-api.fake";
import { vi } from "vitest";
import { codeOf, MY_CODE } from "../factories/person-code.factory";
import { profileRoute } from "./profile-api.fake";
import type { FakeOriginals } from "./image-api.fake";
import { sendEvent, whenEventSourceOpens } from "./event-source.fake";
import type {
  AccessRequestView,
  LiveStream,
  Me,
  MemberView,
  Profile,
  StreamKind,
  StreamSettings,
} from "@services/xove-api-service";

type Reply = { status: number; body?: unknown };
type Call = {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: unknown;
};

export { codeOf, MY_CODE } from "../factories/person-code.factory";

/**
 * A tiny in-memory version of the Java API, installed as window.fetch, with its event stream.
 * Tests change `server.me`, `server.requests`... and assert on `server.calls`. Each stream opened gets
 * a snapshot of the fake's state, and so does every open one after each change a request makes;
 * after changing the fake directly, a test calls `server.tell()` (a fresh snapshot to every stream),
 * or sends one event with `server.send(type, data)`.
 */
export function installFakeApi(
  initial: { me?: Me | null; requests?: AccessRequestView[]; members?: MemberView[] } = {},
) {
  const server = {
    me: initial.me ?? null,
    requests: initial.requests ?? [],
    members: initial.members ?? [],
    /** The live streams, oldest first. Tests set them directly to play other people sharing. */
    streams: [] as FakeStream[],
    /** How many streams can be live at once; undefined plays an older API, with 6. */
    places: 6 as number | undefined,
    /** False plays an API that restarted and forgot this person's seat. */
    seated: true,
    /** The room's seats: how many, taken and waiting; undefined plays an older API that doesn't count them. */
    seatsInfo: { total: 20, taken: 1, waiting: 0 } as { total: number; taken: number; waiting: number } | undefined,
    /** Who watches what, besides me; undefined plays an older API. */
    watching: [] as { code: string; sharerCode: string; kind: StreamKind; mine: boolean }[] | undefined,
    /** Who has a seat, since when; undefined plays an older API that doesn't say. */
    here: undefined as
      { code: string; name: string; picture: string | null; since: string; mine: boolean }[] | undefined,
    /** People's photos by code, for the room's answer where a stream or a seat says none. */
    pictures: {} as Record<string, string>,
    /** What I reported with PUT /api/streams/watching. */
    myWatch: null as { sharerCode: string; kind: StreamKind } | null,
    /** What POST /api/room/enter answers: tests set "waiting" or "offered" to play a full room. */
    seat: { status: "in" } as SeatAnswer,
    /** True once I left the queue (Cancel), until I enter again: the API has no seat or place for me. */
    left: false,
    /** Every member's profile, mine included; tests add the people they look up. */
    profiles: [] as Profile[],
    /** My originals of each kind, newest first; tests add some to play recent images. */
    originals: { picture: [], banner: [], made: 0 } as FakeOriginals,
    /** Every comment on a profile, oldest first; tests add some directly. */
    comments: [] as StoredComment[],
    /** The profiles whose owner turned comments off. */
    commentsOff: new Set<string>(),
    /** How many renames I have left now, and when the next one is allowed when none. */
    nameChangesLeft: 3,
    nextNameChangeAt: null as string | null,
    calls: [] as Call[],
    /** A fresh snapshot to every open stream, as the API sends after a change. */
    tell: () => sendEvent("snapshot", snapshot()),
    /** One event to every open stream. */
    send: (type: string, data: unknown) => sendEvent(type, data),
    /** Force the next matching request to fail: key is "POST /api/access-requests". */
    failures: new Map<string, Reply>(),
    /** Requests that get no answer at all, as when the network is down: key is "GET /api/me". */
    unreachable: new Set<string>(),
    /** Requests that never answer until they're aborted, as a stuck connection: key is "GET /api/me". */
    hanging: new Set<string>(),
    /** The next N matching requests get no answer, then the API answers again: key is "GET /api/me". */
    unreachableFor: new Map<string, number>(),
  };

  const withPicture = <T extends { code: string; picture: string | null }>(p: T): T => ({
    ...p,
    picture: p.picture ?? server.pictures[p.code] ?? null,
  });
  const roomOf = () => ({
    streams: server.streams.map((st) => withPicture({ ...st, mine: st.code === MY_CODE })),
    free: (server.places ?? 6) - server.streams.length,
    places: server.places,
    seated: server.seated,
    seats: server.seatsInfo,
    here: server.here?.map(withPicture),
    watching:
      server.watching &&
      (server.myWatch ? [...server.watching, { code: MY_CODE, ...server.myWatch, mine: true }] : server.watching),
  });
  // What a stream opens with: the API forgot my seat when it doesn't count me seated.
  const snapshot = () => {
    const member = server.me?.status === "MEMBER";
    return {
      me: server.me,
      seat: member && server.seated && !server.left ? server.seat : null,
      room: member ? roomOf() : null,
      admin: server.me?.admin ? { requests: server.requests, members: server.members } : null,
    };
  };
  // Sent once the service is listening, as a real stream's first message comes after it opens.
  whenEventSourceOpens((source) => queueMicrotask(() => source.send("snapshot", snapshot())));

  const route = (method: string, path: string, body: unknown): Reply => {
    const key = `${method} ${path}`;
    const failure = server.failures.get(key);
    if (failure) return failure;

    if (key === "GET /api/me") return server.me ? { status: 200, body: server.me } : { status: 401 };
    if (key === "POST /api/auth/logout") {
      server.me = null;
      return { status: 204 };
    }
    if (key === "POST /api/me/confirm") {
      if (!server.me) return { status: 401 };
      server.me = { ...server.me, confirm: false };
      return { status: 204 };
    }
    if (key === "POST /api/me/set-up") {
      if (!server.me) return { status: 401 };
      if (!server.me.setUp) return { status: 409 };
      const name = String((body as { name?: unknown } | null)?.name ?? "").trim();
      if (!name) return { status: 422, body: { detail: "Your name can't be empty" } };
      server.me = { ...server.me, name, setUp: false };
      return { status: 204 };
    }
    if (key === "POST /api/access-requests") {
      if (server.me) server.me = { ...server.me, status: "PENDING" };
      void body;
      return { status: 201 };
    }
    const streamsState = () => ({ status: 200, body: roomOf() });
    const conflict = (detail: string, reason?: string) => ({ status: 409, body: { status: 409, detail, reason } });
    const isMine = (kind: string) => (st: FakeStream) => st.code === MY_CODE && st.kind === kind;

    if (key === "PUT /api/streams/watching") {
      const target = body as { sharerCode?: string; kind?: StreamKind };
      server.myWatch = target.sharerCode && target.kind ? { sharerCode: target.sharerCode, kind: target.kind } : null;
      return { status: 204 };
    }
    if (key === "POST /api/livekit/token") {
      return {
        status: 200,
        body: { url: "wss://rtc.test", room: "xove", identity: MY_CODE, token: "test-token" },
      };
    }
    if (key === "POST /api/streams") {
      const wanted = body as { kind: StreamKind } & Partial<StreamSettings>;
      if (!server.seated) return conflict("Enter the room first.");
      const settings: StreamSettings = {
        quality: wanted.quality ?? (wanted.kind === "camera" ? "720p" : "1080p"),
        mode: wanted.mode ?? "smooth",
      };
      const own = server.streams.find(isMine(wanted.kind));
      if (own) {
        own.settings = settings;
        return streamsState();
      }
      const places = server.places ?? 6;
      if (server.streams.length >= places) return conflict(`The room already has ${places} streams.`, "full");
      server.streams = [...server.streams, myStream(wanted.kind, server.me?.name ?? "Member", settings)];
      return streamsState();
    }
    const perKind = path.match(/^\/api\/streams\/(screen|camera)\/(settings|stop)$/);
    if (method === "POST" && perKind) {
      const kind = perKind[1] ?? "";
      const action = perKind[2];
      const own = server.streams.find(isMine(kind));
      if (action === "stop") {
        server.streams = server.streams.filter((st) => !isMine(kind)(st));
        return streamsState();
      }
      if (!own) return conflict("Only the person sharing can change how their stream is sent.");
      own.settings = body as StreamSettings;
      return streamsState();
    }

    if (key === "POST /api/room/enter") {
      // A page connected to the video room confirms its seat (after an API restart).
      if ((body as { participantSid?: string } | undefined)?.participantSid && server.seat.status === "in") {
        server.seated = true;
      }
      if (server.seat.status === "in") server.seated = true;
      server.left = false;
      return { status: 200, body: server.seat };
    }
    if (key === "POST /api/room/accept") {
      if (server.seat.status !== "offered") {
        return conflict("There's no seat waiting for you. Keep this page open: you'll get one when it's your turn.");
      }
      server.seat = { status: "in" };
      server.seated = true;
      return { status: 200, body: server.seat };
    }
    if (key === "POST /api/room/cancel") {
      server.left = true;
      return { status: 204 };
    }

    const commentReply = commentRoute(server, method, path, body);
    if (commentReply) return commentReply;
    const profileReply = profileRoute(server, method, path, body);
    if (profileReply) return profileReply;

    if (key === "GET /api/admin/access-requests") return { status: 200, body: server.requests };
    if (key === "GET /api/admin/members") return { status: 200, body: server.members };

    const decide = path.match(/^\/api\/admin\/access-requests\/(\w+)\/(approve|decline)$/);
    if (method === "POST" && decide) {
      server.requests = server.requests.filter((r) => r.code !== decide[1]);
      return { status: 204 };
    }
    const remove = path.match(/^\/api\/admin\/members\/(\w+)$/);
    if (method === "DELETE" && remove) {
      server.members = server.members.filter((m) => m.code !== remove[1]);
      return { status: 204 };
    }
    return { status: 404 };
  };

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const path = String(input);
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body =
      init?.body instanceof FormData
        ? Object.fromEntries(init.body)
        : init?.body
          ? JSON.parse(String(init.body))
          : undefined;
    server.calls.push({ method, path, headers, body });
    const key = `${method} ${path}`;
    const missed = server.unreachableFor.get(key) ?? 0;
    if (missed > 0) server.unreachableFor.set(key, missed - 1);
    if (server.unreachable.has(key) || missed > 0) throw new TypeError("Failed to fetch");
    if (server.hanging.has(key))
      return new Promise<Response>((_, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
      });

    const reply = route(method, path, body);
    // A change the API made is told on every stream after its answer has arrived: on the real one,
    // events go through Kafka, so they come after the direct answer.
    if (method !== "GET" && reply.status < 300) window.setTimeout(() => server.tell(), 0);
    const text = reply.body === undefined ? "" : JSON.stringify(reply.body);
    return new Response(text || null, {
      status: reply.status,
      headers: text ? { "Content-Type": "application/json" } : {},
    });
  });

  vi.stubGlobal("fetch", fetchMock);
  return server;
}

/** One live stream as the fake API keeps it. */
export type FakeStream = Omit<LiveStream, "mine">;

type SeatAnswer =
  { status: "in" } | { status: "waiting"; place: number } | { status: "offered"; until: string; seconds: number };

/** Someone else's live stream: a screen at 1080p Smooth unless said otherwise, started a minute ago. */
export const someoneSharing = (
  name: string,
  person = 7,
  kind: StreamKind = "screen",
  settings: StreamSettings = { quality: kind === "camera" ? "720p" : "1080p", mode: "smooth" },
  since = new Date(Date.now() - 60_000),
): FakeStream => ({ kind, code: codeOf(person), name, picture: null, since: since.toISOString(), settings });

const myStream = (kind: StreamKind, name: string, settings: StreamSettings): FakeStream => ({
  kind,
  code: MY_CODE,
  name,
  picture: null,
  since: new Date().toISOString(),
  settings,
});

/** My stream of this kind, as the fake API has it. */
export const myLiveStream = (server: { streams: FakeStream[] }, kind: StreamKind = "screen") =>
  server.streams.find((st) => st.code === MY_CODE && st.kind === kind);

export const aUser = (overrides: Partial<Me> = {}): Me => ({
  email: "friend@example.com",
  name: "Friend Person",
  code: MY_CODE,
  picture: null,
  status: "NONE",
  admin: false,
  ...overrides,
});
