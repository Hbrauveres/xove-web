import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { playingVideo, recordCanvases } from "../../../../../testing/factories/canvas.factory";
import { EASE_MS, SLOW_EASE, SLOW_SAMPLE_MS } from "./constants/stage-light.constants";
import { StageLight } from "./stage-light.component";
import { easeFor } from "./utils/ease.util";
import { glowLayout } from "./utils/glow-layout.util";
/**
 * Each test's own canvas, tab and clock: fake timers (animation frames included), a recorded 2D
 * context, and the tab's visibility to set. `updates()` is how many times the light was drawn.
 */
function setup() {
  const tab = { hidden: false };
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "setInterval",
      "clearInterval",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
    ],
  });
  const rec = recordCanvases();
  vi.spyOn(document, "hidden", "get").mockImplementation(() => tab.hidden);
  return { rec, tab, updates: () => rec.pictureDraws / 9 };
}

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe("the stage light", () => {
  it("updates once per screen refresh while the video plays, about 60 times a second", () => {
    const { updates } = setup();
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(1000);
    expect(updates()).toBeGreaterThanOrEqual(55);
    expect(updates()).toBeLessThanOrEqual(63);
  });

  it("never reads the picture's pixels: it only draws, so any stream gets its light", () => {
    const { rec, updates } = setup();
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(500);
    expect(rec.pixelReads).toBe(0);
    expect(updates()).toBeGreaterThan(0);
  });

  it("blurs the edges once per update, then cuts them with the fade mask made once", () => {
    const { rec, updates } = setup();
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(200);
    expect(rec.masks).toBe(1);
    expect(rec.blurs.length).toBeGreaterThanOrEqual(updates());
    expect(rec.composites).toContain("destination-in");
  });

  it("draws nothing while the tab is hidden, and starts again when it's back", () => {
    const { tab, updates } = setup();
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    tab.hidden = true;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const before = updates();
    advance(1000);
    expect(updates() - before).toBeLessThanOrEqual(1);

    tab.hidden = false;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    advance(1000);
    expect(updates() - before).toBeGreaterThanOrEqual(50);
  });

  it("draws nothing, and fades the light out, when the video is paused; no light without a video", () => {
    const { updates } = setup();
    const { container, rerender } = render(
      <StageLight video={playingVideo(false)} prefs={{ on: true, brightness: 0.9 }} />,
    );
    advance(1000);
    expect(updates()).toBe(0);
    expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0" });

    rerender(<StageLight video={null} prefs={{ on: true, brightness: 0.9 }} />);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("stops drawing when a playing video is paused", () => {
    const { updates } = setup();
    const video = playingVideo();
    let playing = true;
    Object.defineProperty(video, "paused", { configurable: true, get: () => !playing });
    const { container } = render(<StageLight video={video} prefs={{ on: true, brightness: 0.9 }} />);
    advance(500);
    const before = updates();

    playing = false;
    act(() => {
      video.dispatchEvent(new Event("pause"));
    });
    advance(1000);

    expect(before).toBeGreaterThan(0);
    expect(updates()).toBe(before);
    expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0" });
  });

  it("draws nothing, and fades out, when switched off", () => {
    const { updates } = setup();
    const { container } = render(<StageLight video={playingVideo()} prefs={{ on: false, brightness: 0.9 }} />);
    advance(1000);
    expect(updates()).toBe(0);
    expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0" });
  });

  it("shows the light at the chosen brightness", () => {
    setup();
    const { container, rerender } = render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.4 }} />);
    advance(200);
    expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0.4" });

    rerender(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 1 }} />);
    expect(container.querySelector("canvas")).toHaveStyle({ opacity: "1" });
  });

  it("updates slowly when the system asks for reduced motion", () => {
    const { rec, updates } = setup();
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }) as never,
    );
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(1000);
    expect(SLOW_SAMPLE_MS).toBeGreaterThanOrEqual(400);
    expect(updates()).toBeGreaterThanOrEqual(2);
    expect(updates()).toBeLessThanOrEqual(3);
    // A gentle step each time, not a jump to the new picture.
    expect(rec.alphas.slice(1)).toEqual(rec.alphas.slice(1).map(() => SLOW_EASE));
  });

  it("jumps to the picture the first time, then eases by the time between updates", () => {
    const { rec } = setup();
    render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(200);
    expect(rec.alphas[0]).toBe(1);
    const expected = easeFor(1000 / 60, EASE_MS);
    for (const a of rec.alphas.slice(2)) expect(a).toBeCloseTo(expected, 1);
  });

  it("waits for the picture's size before drawing anything", () => {
    const { updates } = setup();
    const video = playingVideo();
    Object.defineProperty(video, "videoWidth", { configurable: true, get: () => 0 });
    render(<StageLight video={video} prefs={{ on: true, brightness: 0.9 }} />);
    advance(500);
    expect(updates()).toBe(0);
  });

  it("stops drawing once it's gone", () => {
    const { updates } = setup();
    const { unmount } = render(<StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} />);
    advance(200);
    unmount();
    const before = updates();
    advance(1000);
    expect(updates()).toBe(before);
  });

  it("sizes and places its canvas from the stage's shape, the margin included", () => {
    setup();
    const { container } = render(
      <StageLight video={playingVideo()} prefs={{ on: true, brightness: 0.9 }} shape={9 / 16} />,
    );
    const l = glowLayout(36, 64);
    const light = container.querySelector("canvas")!;
    expect([light.width, light.height]).toEqual([l.width, l.height]);
    expect(light.style.left).toMatch(/%$/);
    expect(Number.parseFloat(light.style.left)).toBeCloseTo(Number.parseFloat(l.placement.left), 3);
  });
});
