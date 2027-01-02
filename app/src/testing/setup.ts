import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { appConfig } from "@services/app-config-service";
import { floatingStore } from "@shared/stores/floating-store";
import { toastStore } from "@shared/stores/toast-store";
import { adminViewStore } from "@shared/stores/admin-view-store";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { eventStream } from "@services/event-stream-service";
import { signInWindow } from "@services/sign-in-window-service";
import { fakeCameras, fakeMics, lastRoom, resetFakeLiveKit } from "./fakes/livekit.fake";
import { FakeEventSource, resetFakeEventSources } from "./fakes/event-source.fake";
import { FakeBroadcastChannel, resetFakeBroadcastChannels } from "./fakes/broadcast-channel.fake";

// findBy and waitFor give up after 1 s: a wait that needs longer is a delay that belongs on fake
// timers, and a stuck test fails fast instead of hiding for seconds.
configure({ asyncUtilTimeout: 1000 });

// Testing Library moves fake timers along while findBy and waitFor wait, but only when it sees Jest's
// global: this one hands it Vitest's, so a test on a fake clock (factories/clock.factory.ts) waits the same way.
(globalThis as { jest?: unknown }).jest = { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) };

// No WebRTC in jsdom: every test gets the fake LiveKit instead of the real package.
vi.mock("livekit-client", () => import("./fakes/livekit.fake"));

// No server to stream from: every test gets the fake EventSource, which the fake API answers.
beforeEach(() => {
  vi.stubGlobal("EventSource", FakeEventSource);
  // Google's window answers on a channel: in the tests, one that reaches only the same test.
  vi.stubGlobal("BroadcastChannel", FakeBroadcastChannel);
});

/** Everything one test can leave behind, put back after every test, so no test sees another's.
 * Spies, stubbed globals and variables are the runner's (vite.config.ts); a new piece of shared
 * state in the app gets a reset beside it, called here. */
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.useRealTimers();
  localStorage.clear();
  sessionStorage.clear();
  for (const cookie of document.cookie.split(";")) {
    const name = (cookie.split("=")[0] ?? "").trim();
    if (!name) continue;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
  resetFakeLiveKit();
  toastStore.reset();
  adminViewStore.reset();
  profileCacheStore.reset();
  floatingStore.reset();
  appConfig.reset();
  eventStream.reset();
  signInWindow.reset();
  resetFakeEventSources();
  resetFakeBroadcastChannels();
  resetBrowserStandIns();
});

// jsdom follows a pointer only when it's a real one, and the tests' events aren't.
Element.prototype.setPointerCapture = () => undefined;
Element.prototype.releasePointerCapture = () => undefined;
// Vitest's own can't read jsdom's files. Without it, the fake API answers with a made-up address.
Object.defineProperty(URL, "createObjectURL", { configurable: true, writable: true, value: undefined });

// jsdom lacks these browser APIs.
// No canvas: drawing is the browser's to prove. Without this jsdom warns on every render of the
// stage's light; a test that draws stubs its own context.
const noCanvas = (() => null) as never;
HTMLCanvasElement.prototype.getContext = noCanvas;
// The browser's own modal dialog: jsdom has the element but not its methods. Shown, it's open and
// focuses its first control, as the browser does; the page behind it and Escape are the browser's,
// checked in a real one (e2e).
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.open = true;
  this.querySelector<HTMLElement>("[autofocus], button, [href], input, select, textarea")?.focus();
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
  this.open = false;
};

// The screen picker: the last fake room plays it (`nextPicker`, `nextPickerAudio`).
const fakeMediaDevices = {
  getDisplayMedia: (request?: unknown) => lastRoom().localParticipant.getDisplayMedia(request),
  enumerateDevices: async () => [
    ...fakeCameras.map((c) => ({ ...c, kind: "videoinput", groupId: "" })),
    ...fakeMics.map((m) => ({ ...m, kind: "audioinput", groupId: "" })),
  ],
  addEventListener: () => {},
  removeEventListener: () => {},
};
Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: fakeMediaDevices });
// Media queries: a desktop window that matches none of them. Put back after every test, since a test
// may swap it for a phone's or a tablet's.
const desktopMatchMedia = (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});
Object.defineProperty(window, "matchMedia", { writable: true, configurable: true, value: desktopMatchMedia });

// The page as it begins (its head, with its title; its root's and body's attributes; its address) and the
// process's environment, put back after every test: the tests in a file share one fake browser, and
// Node's own objects (`process.env`, `fetch`, `Headers`) are shared by the files a worker runs. Those
// are changed only through `vi.stubGlobal`, `vi.stubEnv` or `vi.spyOn`, which the runner puts back.
const startHead = document.head.innerHTML;
const startRoot = [...document.documentElement.attributes].map((a) => [a.name, a.value] as const);
const startBody = [...document.body.attributes].map((a) => [a.name, a.value] as const);
const startAddress = location.pathname + location.search + location.hash;
const startEnv = { ...process.env };

/** The browser stand-ins a test may replace, back as setup made them: the media queries, the devices,
 * the canvas, the page's title, head and root, and none of what jsdom lacks and a test defines for
 * itself (fullscreen, an element's animations). */
function resetBrowserStandIns() {
  window.matchMedia = desktopMatchMedia as never;
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: fakeMediaDevices });
  // jsdom has none: a test that plays a graphics card adds it.
  Reflect.deleteProperty(navigator, "mediaCapabilities");
  HTMLCanvasElement.prototype.getContext = noCanvas;
  document.head.innerHTML = startHead;
  const root = document.documentElement;
  for (const { name } of [...root.attributes]) root.removeAttribute(name);
  for (const [name, value] of startRoot) root.setAttribute(name, value);
  for (const { name } of [...document.body.attributes]) document.body.removeAttribute(name);
  for (const [name, value] of startBody) document.body.setAttribute(name, value);
  history.replaceState(null, "", startAddress);
  for (const name of Object.keys(process.env)) if (!(name in startEnv)) delete process.env[name];
  Object.assign(process.env, startEnv);
  for (const own of ["fullscreenElement", "exitFullscreen"])
    delete (document as unknown as Record<string, unknown>)[own];
  delete (HTMLElement.prototype as unknown as Record<string, unknown>).animate;
}
