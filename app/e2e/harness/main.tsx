// The app's room with fake people and moving pictures, in a real browser.
// Query: ?s=live|portrait|facecam|empty (who is live),
// &mycam=portrait or #mycam (my own camera held upright),
// &page=home|sign-in|create-account|is-this-you|set-up|request|pending|admin|waiting|offered (the other pages, the room's queue, a seat
// offered); &page=sign-in&error=<code> shows a sign-in's error on Sign in; &page=request&fail=request makes the API refuse the request;
// &page=admin&withAdmin=1 adds an admin to the members. &google=blocked: the browser blocks Google's window
// (`google-window.ts`).
// &page=profile (mine, at /profile, which opens /u/<my code>); &page=person&code=P0000002 (someone's).
// &comments=1: comments on Marina's profile (Rafa's, with Marina's reply) and on mine (Rafa's);
// &comments=off: mine are turned off; &comments=many: twelve on Marina's and on mine, so the profiles scroll.
// &router=browser: the app on the browser's own history, as in production, so its back button works
// (the address becomes the page's; the scene's query stays after it).
// &admin=1: in the room as an admin (my menu shows Admin; the API sends the name Marina hid)
// &mynames=1: my profile has two previous names, to remove
// &images=1: my picture and banner are drawn photos in use, each with older ones in Recent; &images=old: my picture
// was saved before the originals were kept: it is its own original, 512 × 512, kept whole
// &still=1: the pictures drawn once and held, for comparing screenshots
// &held=1: the browser holds the room's sound back until the page's first click or key
// &me=down|fail|later: the check of who's signed in gets no answer (down), a 500 (fail), or no answer
// for its first two tries and then the member (later)
import { createRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router";
import "@shared/styles/tokens.css";
import "@shared/styles/global.css";
import { AuthProvider } from "@shared/stores/auth-store";
import { AppRoutes } from "@routes/app-routes";
import { isHandheld } from "@services/media-devices-service";
import { PROFILE_INVITE_KEY } from "@services/preferences-service";
import { PhoneNoticePage } from "@features/phone-notice";
import { aUser, codeOf, installFakeApi, MY_CODE, someoneSharing } from "@testing/fakes/api.fake";
import { aProfile } from "@testing/factories/profile.factory";
import { aSkyImage, skyPhoto } from "@testing/factories/sky-photo.factory";
import { FakeEventSource } from "@testing/fakes/event-source.fake";
import { FakeTrack, lastRoom, rooms } from "@testing/fakes/livekit.fake";
import { harnessName, harnessQuery } from "./query";
import { installRoomPanel } from "./room";
import { PHOTOS } from "./photos";
import { installGoogleWindow } from "./google-window";

/** How long a member's profile takes to answer with `&profiles=slow`. */
const SLOW_PROFILE_MS = 1200;

type Scene = { w: number; h: number; draw: (c: CanvasRenderingContext2D, t: number) => void };
const scenes: Record<string, Scene> = {
  game: {
    w: 1920,
    h: 1080,
    draw(c, t) {
      const g = c.createLinearGradient(0, 0, 0, 1080);
      g.addColorStop(0, "#2b1a5a");
      g.addColorStop(0.55, "#d9576b");
      g.addColorStop(1, "#f6a95a");
      c.fillStyle = g;
      c.fillRect(0, 0, 1920, 1080);
      c.fillStyle = "#ffd27a";
      c.beginPath();
      c.arc(1300, 560 + Math.sin(t / 900) * 20, 150, 0, 7);
      c.fill();
      c.fillStyle = "#1d1430";
      c.beginPath();
      c.moveTo(0, 800);
      c.lineTo(350, 540);
      c.lineTo(620, 700);
      c.lineTo(960, 450);
      c.lineTo(1300, 720);
      c.lineTo(1920, 640);
      c.lineTo(1920, 1080);
      c.lineTo(0, 1080);
      c.fill();
    },
  },
  portraitCam: {
    w: 720,
    h: 1280,
    draw(c, t) {
      const g = c.createRadialGradient(360, 300, 50, 360, 600, 900);
      g.addColorStop(0, "#e9d9c0");
      g.addColorStop(1, "#5a4636");
      c.fillStyle = g;
      c.fillRect(0, 0, 720, 1280);
      c.fillStyle = "#2c2f3a";
      c.fillRect(250, 520, 220, 380 + Math.sin(t / 700) * 10);
      c.fillStyle = "#c58c6a";
      c.beginPath();
      c.arc(360, 450, 70, 0, 7);
      c.fill();
    },
  },
  faceCam: {
    w: 1280,
    h: 720,
    draw(c, t) {
      const g = c.createRadialGradient(900, 150, 50, 640, 360, 900);
      g.addColorStop(0, "#e9a86b");
      g.addColorStop(1, "#1c1412");
      c.fillStyle = g;
      c.fillRect(0, 0, 1280, 720);
      c.fillStyle = "#c58c6a";
      c.beginPath();
      c.arc(640, 330 + Math.sin(t / 600) * 6, 140, 0, 7);
      c.fill();
    },
  },
  code: {
    w: 1920,
    h: 1080,
    draw(c) {
      c.fillStyle = "#1e1f24";
      c.fillRect(0, 0, 1920, 1080);
      const cols = ["#c792ea", "#82aaff", "#c3e88d", "#f78c6c", "#89ddff", "#ffcb6b"];
      for (let i = 0; i < 24; i++) {
        c.fillStyle = cols[i % cols.length] ?? "#fff";
        c.fillRect(380 + (i % 4) * 60, 80 + i * 38, 300 + ((i * 97) % 500), 18);
      }
    },
  },
};
const STILL = new URLSearchParams(harnessQuery()).get("still") === "1";
const pictureOf = new WeakMap<object, string>();
const streamFor = new Map<string, MediaStream>();
function stream(name: string) {
  let s = streamFor.get(name);
  if (s) return s;
  const sc = scenes[name];
  if (!sc) throw new Error(`No scene called ${name}`);
  const cv = document.createElement("canvas");
  cv.width = sc.w;
  cv.height = sc.h;
  const ctx = cv.getContext("2d")!;
  // &still=1: every picture drawn once and held, so screenshots of two runs can be compared.
  const tick = (t: number) => {
    sc.draw(ctx, t);
    requestAnimationFrame(tick);
  };
  if (!STILL) requestAnimationFrame(tick);
  sc.draw(ctx, 0);
  s = cv.captureStream(24);
  streamFor.set(name, s);
  return s;
}
const attach = FakeTrack.prototype.attach;
FakeTrack.prototype.attach = function (el: HTMLMediaElement) {
  // My own camera (the settings' preview, or sending it): a face too.
  // My own screen (the picker gives a drawn page) and my own camera: pictures too.
  const source = (this as unknown as { source?: string }).source;
  // &mycam=portrait, or #mycam on a published build, where a link can't carry a query:
  // my camera is a phone's, held upright.
  const upright = new URLSearchParams(harnessQuery()).get("mycam") === "portrait" || location.hash === "#mycam";
  const myCam = upright ? "portraitCam" : "faceCam";
  const name = pictureOf.get(this) ?? (source === "camera" ? myCam : source === "screen_share" ? "code" : undefined);
  if (name && el instanceof HTMLVideoElement) {
    el.srcObject = stream(name);
    void el.play().catch(() => {});
  }
  return attach.call(this, el);
};

// The headless browser has no screen to capture: the picker returns a drawn picture.
if (navigator.mediaDevices) {
  navigator.mediaDevices.getDisplayMedia = async () => stream("code").clone();
  // Nor cameras: six to pick from in the settings and the camera's drop-up, so a list scrolls.
  // &cams=emeet: Henrique's two cameras, with long names.
  const cams = new URLSearchParams(harnessQuery()).get("cams");
  const emeet = cams === "emeet";
  // One name too long for a picker's option, cut there.
  const long =
    cams === "long" ? [{ deviceId: "cam-7", label: "Logitech BRIO Ultra HD Pro Business Webcam (046d:085e)" }] : [];
  navigator.mediaDevices.enumerateDevices = async () =>
    (emeet
      ? [
          { deviceId: "cam-1", label: "EMEET STUDIO Virtual Camera" },
          { deviceId: "cam-2", label: "EMEET PIXY (328f:00c0)" },
        ]
      : [
          { deviceId: "cam-1", label: "Webcam C920" },
          { deviceId: "cam-2", label: "MacBook Pro camera" },
          { deviceId: "cam-3", label: "OBS Virtual Camera" },
          { deviceId: "cam-4", label: "Elgato Facecam" },
          { deviceId: "cam-5", label: "Iriun Webcam" },
          { deviceId: "cam-6", label: "Continuity Camera" },
          ...long,
        ]
    )
      .map((c) => ({ ...c, kind: "videoinput", groupId: "", toJSON: () => c }))
      // And two microphones.
      .concat(
        [
          { deviceId: "mic-1", label: "Headset (USB)" },
          { deviceId: "mic-2", label: "MacBook Pro microphone" },
        ].map((m) => ({ ...m, kind: "audioinput", groupId: "", toJSON: () => m })),
      ) as MediaDeviceInfo[];
}
const params = new URLSearchParams(harnessQuery());
// "Me" joined before profiles with nothing of my own, so the room would invite me to set mine up:
// answered already, unless the page asks to see the invite (&invite=1).
if (params.get("invite") !== "1") localStorage.setItem(PROFILE_INVITE_KEY, "true");
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const scenario = params.get("s") ?? "empty";

// &page=: the pages other than the room, to check them on every device too.
const page = params.get("page");
const signedOut = page === "home" || page === "sign-in" || page === "create-account";
const server = installFakeApi({
  me: signedOut
    ? null
    : aUser({
        name: "Henrique Brauveres",
        // &as=none: someone not let in yet, on any page (the profile pages send them away).
        status: page === "request" || params.get("as") === "none" ? "NONE" : page === "pending" ? "PENDING" : "MEMBER",
        admin: page === "admin" || params.get("admin") === "1",
        // &page=is-this-you: back after days away, asked "Is this you?" first.
        ...(page === "is-this-you"
          ? { email: "henrique@example.com", code: "P0000999", picture: null, confirm: true }
          : {}),
        // &page=set-up: a new member, still to set up their profile.
        ...(page === "set-up" ? { setUp: true } : {}),
      }),
  // Admin's lists, on its page or opened over the room by an admin (&admin=1).
  ...(page === "admin" || params.get("admin") === "1"
    ? {
        requests: [
          {
            code: "P0000001",
            name: harnessName("Marina Costa"),
            email: "marina@example.com",
            avatarUrl: null,
            message: "Hi, it's Marina from the Friday games.",
            createdAt: ago(90),
          },
        ],
        members: [
          {
            code: "P0000003",
            name: harnessName("Rafa Lima"),
            email: "rafa@example.com",
            avatarUrl: null,
            admin: false,
          },
          ...(params.get("withAdmin") === "1"
            ? [{ code: "P0000005", name: "Bia Rocha", email: "bia@example.com", avatarUrl: null, admin: true }]
            : []),
        ],
      }
    : {}),
});
// The tab's event stream is the fake's too: every change the fake makes reaches the page as the
// API's events would, and a test changes the fake through `__server`, then `tell()`s it.
(globalThis as Record<string, unknown>).EventSource = FakeEventSource;
(window as unknown as { __server: typeof server }).__server = server;
installGoogleWindow(params.get("google") === "blocked", (me) => {
  server.me = aUser({ name: "Bruno Lima", email: "bruno@example.com", status: "NONE", ...me });
});
const meAnswer = params.get("me");
if (meAnswer === "down") server.unreachable.add("GET /api/me");
if (meAnswer === "fail") server.failures.set("GET /api/me", { status: 500 });
if (meAnswer === "later") server.unreachableFor.set("GET /api/me", 2);
if (params.get("fail") === "request")
  server.failures.set("POST /api/access-requests", {
    status: 400,
    body: { detail: "Message is too long (max 500 characters)" },
  });
// The room is full: I'm second in the queue.
if (page === "waiting") server.seat = { status: "waiting", place: 2 };
// A seat is free for me: the offer, with 30 seconds to enter.
if (page === "offered")
  server.seat = { status: "offered", until: new Date(Date.now() + 30_000).toISOString(), seconds: 30 };
// Marina and Rafa have photos, everywhere the API gives one: the room, their profiles.
server.pictures = PHOTOS;
server.here = [
  { code: MY_CODE, name: harnessName("Henrique"), picture: null, since: ago(24), mine: true },
  { code: "P0000002", name: harnessName("Marina"), picture: null, since: ago(18), mine: false },
  { code: "P0000003", name: harnessName("Rafa"), picture: null, since: ago(0.2), mine: false },
];
server.seatsInfo = { total: 20, taken: 3, waiting: 0 };
// Everyone's profile, for the popup and the pages: Marina's filled in, the others plain; mine with
// my name, each with the day they joined.
server.profiles = [
  aProfile({
    code: MY_CODE,
    name: "Henrique Brauveres",
    joined: "2024-01-15",
    previousNames: params.get("mynames") === "1" ? ["Henrique B.", "Rique"] : [],
    accounts:
      params.get("myaccounts") === "1"
        ? [
            { network: "STEAM", handle: "henrique.b", url: "https://steamcommunity.com/id/henrique.b" },
            { network: "DISCORD", handle: "rique", url: null },
            { network: "TWITCH", handle: "riquelive", url: "https://twitch.tv/riquelive" },
          ]
        : [],
  }),
  aProfile({
    code: "P0000002",
    name: harnessName("Marina"),
    joined: "2024-03-02",
    previousNames: ["Mari"],
    picture: PHOTOS["P0000002"] ?? null,
    // A name she hid: the API sends it to admins only.
    ...(params.get("admin") === "1" ? { hiddenNames: ["Marinha"] } : {}),
    about: "Friday games and too much coffee.",
    accounts: [
      { network: "STEAM", handle: "marina.c", url: "https://steamcommunity.com/id/marina.c" },
      { network: "DISCORD", handle: "marina", url: null },
    ],
  }),
  aProfile({ code: "P0000003", name: harnessName("Rafa"), joined: "2025-06-20", picture: PHOTOS["P0000003"] ?? null }),
  aProfile({ code: "P0000004", name: "Ana", joined: "2026-02-11" }),
  aProfile({ code: "P0000005", name: "Bia", joined: "2024-01-20" }),
];
// &images=1 or old: my images and the recent ones, as the API keeps them.
const images = params.get("images");
if (images === "1") {
  const wide = (code: string, top: string, bottom: string, inUse = false) =>
    aSkyImage(code, skyPhoto(top, bottom, 2400, 1000), {
      width: 2400,
      height: 1000,
      crop: { x: 300, y: 200, w: 1800, h: 600 },
      inUse,
    });
  server.originals.picture = [
    aSkyImage("A0000001", skyPhoto("#2d2766", "#f39a5b"), { inUse: true }),
    aSkyImage("A0000002", skyPhoto("#0e3b4a", "#7fd1c7")),
    aSkyImage("A0000003", skyPhoto("#3a1240", "#e86fa8")),
  ];
  server.originals.banner = [wide("B0000001", "#1b2a4a", "#e0744a", true), wide("B0000002", "#0e3b4a", "#7fd1c7")];
}
if (images === "old") {
  const kept = skyPhoto("#2d2766", "#f39a5b", 512, 512);
  const whole = { x: 0, y: 0, w: 512, h: 512 };
  server.originals.picture = [aSkyImage("C0000001", kept, { width: 512, height: 512, crop: whole, inUse: true })];
}
const inUse = (kind: "picture" | "banner") => server.originals[kind].find((o) => o.inUse)?.cut ?? null;
if (images)
  server.profiles = server.profiles.map((p) =>
    p.code === MY_CODE
      ? { ...p, picture: inUse("picture"), banner: inUse("banner"), bannerShows: inUse("banner") ? "image" : null }
      : p,
  );
// &banners=1: Marina saved Bars of three colours (an older kind, drawn as the blend now), which show; everyone else
// has the banner from their code.
if (params.get("banners") === "1")
  server.profiles = server.profiles.map((p) =>
    p.code === "P0000002"
      ? {
          ...p,
          bannerShows: "colours",
          bannerColours: {
            type: "bars",
            colours: [
              { colour: "#2fc1c9", strength: 60, x: 15, y: 20 },
              { colour: "#7b3fd6", strength: 70, x: 50, y: 50 },
              { colour: "#c23d78", strength: 80, x: 85, y: 80 },
            ],
          },
        }
      : p,
  );
// &comments=1: Rafa asked Marina about Friday and she answered; Rafa left me a word too.
if (params.get("comments") === "1")
  server.comments = [
    { code: "C0000001", owner: "P0000002", author: "P0000003", replyTo: null, text: "Friday again?", at: ago(140) },
    { code: "C0000002", owner: "P0000002", author: "P0000002", replyTo: "C0000001", text: "Always.", at: ago(95) },
    {
      code: "C0000003",
      owner: MY_CODE,
      author: "P0000003",
      replyTo: null,
      text: "Nice stream yesterday.",
      at: ago(30),
    },
  ];
// &comments=many: Rafa and Ana left twelve words on Marina's profile and on mine: both profiles outgrow the window.
const SAID = ["Nice stream yesterday.", "Friday again?", "That last round was unreal.", "Coffee next week?"];
if (params.get("comments") === "many")
  server.comments = [MY_CODE, "P0000002"].flatMap((owner, o) =>
    Array.from({ length: 12 }, (_, i) => ({
      code: `C${String(o * 100 + i + 1).padStart(7, "0")}`,
      owner,
      author: i % 2 === 0 ? "P0000003" : "P0000004",
      replyTo: null,
      text: SAID[i % SAID.length]!,
      at: ago(30 + i * 60),
    })),
  );
// &comments=off: I turned mine off (the comments stay, hidden).
if (params.get("comments") === "off") server.commentsOff.add(MY_CODE);
// &renames=0: my three name changes in 30 minutes used; the next in 22 minutes.
if (params.get("renames") === "0") {
  server.nameChangesLeft = 0;
  server.nextNameChangeAt = new Date(Date.now() + 22 * 60_000).toISOString();
}
// &profiles=slow: a member's profile answers only after 1.2 s, as on a slow network.
if (params.get("profiles") === "slow") {
  const answer = window.fetch;
  window.fetch = async (input, init) => {
    if (/^\/api\/people\/\w+$/.test(String(input)) && (init?.method ?? "GET") === "GET")
      await new Promise((later) => window.setTimeout(later, SLOW_PROFILE_MS));
    return answer(input, init);
  };
}
// &searches=used: the search's limit reached ("ma" is refused).
if (params.get("searches") === "used")
  server.failures.set("GET /api/people?q=ma", {
    status: 429,
    body: { status: 429, detail: "Too many searches. Try again in 40 s." },
  });
// Ana shares her camera there: she's here too, in a seat of her own.
if (scenario === "live") {
  server.here = [...server.here, { code: "P0000004", name: "Ana", picture: null, since: ago(2), mine: false }];
  server.seatsInfo = { ...server.seatsInfo, taken: 4 };
}
if (scenario === "live")
  server.streams = [
    someoneSharing(harnessName("Marina"), 2, "screen", undefined, new Date(Date.now() - 4_360_000)),
    someoneSharing(harnessName("Rafa"), 3, "screen", undefined, new Date(Date.now() - 2_285_000)),
    someoneSharing("Ana", 4, "camera", undefined, new Date(Date.now() - 95_000)),
  ];
// Two others watch Marina's screen: the stage's info row shows who.
if (scenario === "live")
  server.watching = [3, 4].map((n) => ({
    code: codeOf(n),
    sharerCode: "P0000002",
    kind: "screen" as const,
    mine: false,
  }));
// Marina shares her screen and her camera: the camera is the facecam over her screen.
if (scenario === "facecam")
  server.streams = [
    someoneSharing(harnessName("Marina"), 2, "screen", undefined, new Date(Date.now() - 4_360_000)),
    someoneSharing(harnessName("Marina"), 2, "camera", undefined, new Date(Date.now() - 4_300_000)),
  ];
// &crowd=1 (with s=live): twelve here, each arrived at their own time; Marina and Rafa live, Ana's
// camera off. The people drawer's Find a name, its sections and its scrolling list.
const CROWD = ["Veres", "Lu", "Bia", "João", "Caio", "Duda", "Tati", "Gabi"];
const crowd = scenario === "live" && params.get("crowd") === "1";
if (crowd) {
  const more = CROWD.map((name, i) => ({ code: codeOf(11 + i), name, picture: null, since: ago(16 - i), mine: false }));
  server.here = [...(server.here ?? []), ...more];
  server.seatsInfo = { total: 20, taken: 12, waiting: 0 };
  server.streams = server.streams.filter((st) => st.code !== "P0000004");
  server.profiles = [...server.profiles, ...more.map((m) => aProfile({ code: m.code, name: m.name }))];
}
// The portrait scene's people are Matheus and Ana, in the room's list as on the stage.
if (scenario === "portrait")
  server.here = (server.here ?? []).map((h) =>
    h.code === "P0000002" ? { ...h, name: "Matheus" } : h.code === "P0000003" ? { ...h, name: "Ana" } : h,
  );
if (scenario === "portrait")
  server.streams = [
    someoneSharing("Matheus", 2, "camera", undefined, new Date(Date.now() - 212_000)),
    someoneSharing("Ana", 3, "camera", undefined, new Date(Date.now() - 95_000)),
  ];
/** How long a slow stream's video takes to arrive, after the room has listed the stream. */
const SLOW_VIDEO_MS = 4000;
const wait = () =>
  new Promise<void>((r) => {
    const go = () => (rooms.length ? r() : setTimeout(go, 50));
    go();
  });
void wait().then(() =>
  setTimeout(() => {
    const room = lastRoom();
    room.join("P0000002", scenario === "portrait" ? "Matheus" : harnessName("Marina"));
    room.join("P0000003", scenario === "portrait" ? "Ana" : harnessName("Rafa"));
    if (scenario === "live") {
      // &sound=1: Marina's screen comes with its sound (the volume mixer).
      pictureOf.set(room.publishScreen("P0000002", { withSound: params.get("sound") === "1" }), "game");
      pictureOf.set(room.publishScreen("P0000003"), "code");
      if (crowd) room.join("P0000004", "Ana");
      else pictureOf.set(room.publishCamera("P0000004"), "faceCam");
      if (crowd) CROWD.forEach((name, i) => room.join(codeOf(11 + i), name));
    }
    if (scenario === "facecam") {
      pictureOf.set(room.publishScreen("P0000002"), "game");
      pictureOf.set(room.publishCamera("P0000002"), "faceCam");
    }
    if (scenario === "portrait") {
      pictureOf.set(room.publishCamera("P0000002", { height: 1280 }), "portraitCam");
      pictureOf.set(room.publishCamera("P0000003"), "faceCam");
    }
    // &held=1: the room has a sound to play and the browser refuses it, as before any click.
    if (params.get("held") === "1") room.holdSound();
    // For /validate: things that happen while the pointer rests on the page.
    (window as unknown as { __xove: Record<string, (...a: never[]) => unknown> }).__xove = {
      // Everyone stops: the stage goes empty (fullscreen from the empty stage).
      everyoneStops: () => {
        for (const s of server.streams) room.unpublish(s.code, s.kind === "camera" ? "camera" : "screen_share");
        server.streams = [];
        server.tell();
        // The watches stay a moment, as the API's may: the app says "Watching" only for someone live.
      },
      // Marina starts sharing her screen (the room then watches her).
      marinaGoesLive: () => {
        server.streams = [...server.streams, someoneSharing(harnessName("Marina"), 2, "screen", undefined, new Date())];
        server.tell();
        pictureOf.set(room.publishScreen("P0000002"), "game");
      },
      // Marina starts sharing, her video on its way for a moment (the stage's "Loading…" while it starts).
      marinaGoesLiveSlowly: () => {
        server.streams = [...server.streams, someoneSharing(harnessName("Marina"), 2, "screen", undefined, new Date())];
        server.tell();
        setTimeout(() => pictureOf.set(room.publishScreen("P0000002"), "game"), SLOW_VIDEO_MS);
      },
      // Marina renames herself and sets a picture: the API tells everyone (person.changed).
      marinaChanges: (name: string, picture: string) => {
        const who = (p: { code: string }) => p.code === "P0000002";
        server.here = (server.here ?? []).map((h) => (who(h) ? { ...h, name, picture } : h));
        server.streams = server.streams.map((s) => (who(s) ? { ...s, name, picture } : s));
        server.profiles = server.profiles.map((p) => (who(p) ? { ...p, name, picture } : p));
        server.send("person.changed", { code: "P0000002", name, picture });
      },
      // I rename myself (from my own page, in another tab): the API tells everyone, me too.
      iRename: (name: string) => {
        server.here = (server.here ?? []).map((h) => (h.code === MY_CODE ? { ...h, name } : h));
        if (server.me) server.me = { ...server.me, name };
        server.send("person.changed", { code: MY_CODE, name, picture: null });
      },
      // Rafa leaves a comment on my profile, or answers one there: the API tells only me.
      commentArrives: (reply = false) =>
        server.send("comment.added", {
          code: MY_CODE,
          by: "P0000003",
          name: harnessName("Rafa"),
          picture: null,
          at: new Date().toISOString(),
          reply,
        }),
      // The video room: how many the page opened, and whether the last one was left.
      videoRooms: () => rooms.length,
      videoLeft: () => lastRoom().disconnected,
      // Every request the page made to the API so far, as "METHOD path".
      requests: () => server.calls.map((c) => `${c.method} ${c.path}`),
      // How many times the room was asked to start its sound (LiveKit's startAudio, after a click).
      soundStarts: () => room.startAudio.mock.calls.length,
    };
    // My mic: a real, quiet test tone that rises and falls like speech, in phrases with silences between.
    const createTracks = room.localParticipant.createTracks;
    room.localParticipant.createTracks = (async (options?: { video?: unknown; audio?: unknown }) => {
      const tracks = await createTracks(options);
      if (options?.audio && !options.video && typeof AudioContext !== "undefined") {
        const ctx = new AudioContext();
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        const out = ctx.createMediaStreamDestination();
        tone.frequency.value = 220;
        tone.connect(gain).connect(out);
        tone.start();
        let t = 0;
        setInterval(() => {
          t += 1;
          gain.gain.value = t % 12 < 7 ? 0.02 + 0.12 * Math.abs(Math.sin(t / 3)) : 0;
        }, 80);
        const sent = out.stream.getAudioTracks()[0];
        if (sent) {
          // As LiveKit does: the voice's processor (the noise gate) runs on the mic, in the context it's given.
          const mic = tracks[0] as unknown as {
            mediaStreamTrack: MediaStreamTrack;
            setAudioContext: (c: AudioContext) => void;
            setProcessor: (p: {
              init: (o: { kind: string; track: MediaStreamTrack; audioContext: AudioContext }) => Promise<void>;
            }) => Promise<void>;
          };
          let given = ctx;
          mic.mediaStreamTrack = sent;
          mic.setAudioContext = (c) => (given = c);
          mic.setProcessor = (p) => p.init({ kind: "audio", track: sent, audioContext: given });
        }
      }
      return tracks;
    }) as typeof createTracks;
    // The room panel: set the states and play the other people from the page itself.
    installRoomPanel(server, room, (track, name) => pictureOf.set(track, name));
  }, 300),
);

const startAt =
  {
    home: "/",
    "sign-in": params.get("error") ? `/sign-in?error=${params.get("error")}` : "/sign-in",
    "create-account": "/create-account",
    "is-this-you": "/is-this-you",
    request: "/request-access",
    pending: "/request-access",
    admin: "/admin",
    profile: "/profile",
    person: `/u/${params.get("code") ?? "P0000002"}`,
  }[page ?? ""] ?? "/room";
const onBrowserHistory = params.get("router") === "browser";
// The first load starts at its scene; a reload keeps its address and its history entry, as a real one does.
if (onBrowserHistory && location.pathname === "/") history.replaceState(null, "", `${startAt}${location.search}`);
const app = (
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
);

// As the app's root: a phone or a tablet (touch emulated by the browser) gets only the notice.
createRoot(document.getElementById("root")!).render(
  isHandheld() ? (
    <PhoneNoticePage />
  ) : onBrowserHistory ? (
    <BrowserRouter>{app}</BrowserRouter>
  ) : (
    <MemoryRouter initialEntries={[startAt]}>{app}</MemoryRouter>
  ),
);
