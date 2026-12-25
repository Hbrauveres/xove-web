import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { floatingStore } from "@shared/stores/floating-store";
import { toastStore } from "@shared/stores/toast-store";
import { Tooltip } from "@shared/components/tooltip";
import { TIP_REST_MS } from "@shared/constants/floating.constants";
import { fakeCameras, fakeMics, rooms } from "./fakes/livekit.fake";

// Each pair: the first test leaves something behind, the second finds it gone. The pairs run in
// their written order, so the reset is what the second one proves; in the other order both pass
// trivially, which is the point: no test depends on another.

describe("after every test, the page is clean", { shuffle: false }, () => {
  it("1. leaves a rendered page", () => {
    render(<p>Left behind</p>);
  });
  it("2. finds an empty page", () => {
    expect(document.body).toBeEmptyDOMElement();
  });
});

describe("after every test, storage and cookies are clear", { shuffle: false }, () => {
  it("1. leaves an item in each storage, and a cookie", () => {
    localStorage.setItem("xove.left", "1");
    sessionStorage.setItem("xove.left", "1");
    document.cookie = "XSRF-TOKEN=left";
  });
  it("2. finds them empty", () => {
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });
});

describe("after every test, spies, globals, variables and timers are put back", { shuffle: false }, () => {
  it("1. leaves a spy, a stubbed global, a stubbed variable and fake timers", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    vi.stubGlobal("leftBehind", true);
    vi.stubEnv("VITE_LEFT", "1");
    vi.useFakeTimers();
  });
  it("2. finds the real ones", () => {
    expect(vi.isMockFunction(Math.random)).toBe(false);
    expect("leftBehind" in globalThis).toBe(false);
    expect(import.meta.env.VITE_LEFT).toBeUndefined();
    expect(vi.isFakeTimers()).toBe(false);
  });
});

describe("after every test, the app's shared pieces are reset", { shuffle: false }, () => {
  it("1. leaves a toast and something floating", () => {
    vi.useFakeTimers();
    toastStore.show("Left behind");
    floatingStore.add({
      kind: "rest",
      close: () => {
        throw new Error("a closed piece from an earlier test was closed again");
      },
      area: () => null,
    });
  });
  it("2. finds no toast and nothing floating", () => {
    expect(toastStore.current()).toBeNull();
    expect(() => floatingStore.add({ kind: "rest", close: () => {}, area: () => null })).not.toThrow();
  });
});

const twoTips = () =>
  render(
    <div>
      <Tooltip text="First">
        <button>A</button>
      </Tooltip>
      <Tooltip text="Second">
        <button>B</button>
      </Tooltip>
    </div>,
  );

describe("after every test, the tooltip is cold", { shuffle: false }, () => {
  it("1. leaves it warm: one just hid", () => {
    vi.useFakeTimers();
    twoTips();
    const a = screen.getByRole("button", { name: "A" });
    fireEvent.pointerEnter(a, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    fireEvent.pointerLeave(a, { pointerType: "mouse" });
  });
  it("2. finds it waiting for a rest again", () => {
    vi.useFakeTimers();
    twoTips();
    fireEvent.pointerEnter(screen.getByRole("button", { name: "B" }), { pointerType: "mouse" });
    expect(document.querySelector('[role="tooltip"][data-shown]')).toBeNull();
  });
});

describe("after every test, the fake LiveKit is new", { shuffle: false }, () => {
  it("1. leaves a room and a camera unplugged", () => {
    rooms.push({} as (typeof rooms)[number]);
    fakeCameras.pop();
    for (const mic of fakeMics) mic.label = "Changed";
  });
  it("2. finds no room, and the browser's devices as they were", () => {
    expect(rooms).toHaveLength(0);
    expect(fakeCameras.map((c) => c.deviceId)).toEqual(["cam-1", "cam-2"]);
    expect(fakeMics.map((m) => m.label)).toEqual(["Headset (USB)", "MacBook Pro microphone"]);
  });
});

describe("after every test, the browser's stand-ins are as setup made them", { shuffle: false }, () => {
  it("1. leaves a phone's media queries and a fullscreen page", () => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query })) as never;
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => document.body });
    document.exitFullscreen = async () => {};
  });
  it("2. finds a desktop window and no fullscreen", () => {
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(false);
    expect(document.fullscreenElement).toBeUndefined();
    expect("exitFullscreen" in document).toBe(false);
  });
});

describe("after every test, the page's title, head and root are as they began", { shuffle: false }, () => {
  it("1. leaves a new title, something in the head and attributes on the root", () => {
    document.title = "Left behind";
    document.head.append(document.createElement("style"));
    document.documentElement.setAttribute("data-left", "1");
    document.documentElement.style.setProperty("--left", "1");
  });
  it("2. finds them as setup left them", () => {
    expect(document.title).toBe("");
    expect(document.head.querySelector("style")).toBeNull();
    expect(document.documentElement.hasAttribute("data-left")).toBe(false);
    expect(document.documentElement.style.getPropertyValue("--left")).toBe("");
  });
});

describe("after every test, the browser's devices and canvas are setup's", { shuffle: false }, () => {
  it("1. leaves other devices and a canvas that draws", () => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { left: true } });
    HTMLCanvasElement.prototype.getContext = (() => ({ left: true })) as never;
    Object.defineProperty(navigator, "mediaCapabilities", { configurable: true, value: { left: true } });
  });
  it("2. finds setup's screen picker and a canvas that draws nothing", () => {
    expect(typeof navigator.mediaDevices.getDisplayMedia).toBe("function");
    expect(document.createElement("canvas").getContext("2d")).toBeNull();
    expect("mediaCapabilities" in navigator).toBe(false);
  });
});

describe(
  "after every test, the body's own attributes, the address and the environment are put back",
  { shuffle: false },
  () => {
    it("1. leaves a style and an attribute on the body, a new address and an environment variable", () => {
      document.body.style.overflow = "hidden";
      document.body.setAttribute("data-left", "1");
      history.pushState({}, "", "/left");
      process.env.XOVE_LEFT = "1";
    });
    it("2. finds the body bare, the address back at the start and the variable gone", () => {
      expect(document.body.getAttribute("style")).toBeNull();
      expect(document.body.hasAttribute("data-left")).toBe(false);
      expect(location.pathname).toBe("/");
      expect(process.env.XOVE_LEFT).toBeUndefined();
    });
  },
);
