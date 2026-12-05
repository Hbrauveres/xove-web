import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TAB_SWITCH } from "../constants/tabs.constants";
import { useTabSwitch } from "./use-tab-switch.hook";

/** The panels' holder, as tall as `now` says; its one panel as tall as `next`. */
const holder = (heights: { now: number; next: number }) => {
  const el = document.createElement("div");
  const panel = document.createElement("div");
  el.append(panel);
  Object.defineProperty(el, "offsetHeight", { get: () => heights.now });
  Object.defineProperty(panel, "offsetHeight", { get: () => heights.next });
  return { current: el };
};

const started = (on = true) => {
  vi.useFakeTimers();
  const heights = { now: 300, next: 180 };
  const ref = holder(heights);
  const hook = renderHook(({ chosen }) => useTabSwitch(chosen, ref, on), { initialProps: { chosen: "colours" } });
  return { ...hook, ref, heights };
};
const after = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("a switch between panels of their own height", () => {
  it("fades out, swaps, glides to the new height, then fades in", () => {
    const { result, rerender, ref } = started();
    rerender({ chosen: "image" });
    expect(result.current).toEqual({ shown: "colours", phase: "out" });
    after(TAB_SWITCH.out);
    expect(result.current).toEqual({ shown: "image", phase: "glide" });
    expect(ref.current.style.height).toBe("180px");
    after(TAB_SWITCH.glide);
    expect(result.current).toEqual({ shown: "image", phase: "in" });
    expect(ref.current.style.height).toBe("");
    after(TAB_SWITCH.in);
    expect(result.current).toEqual({ shown: "image", phase: "idle" });
  });

  it("carries on from what's on screen when another tab is chosen mid-switch", () => {
    const { result, rerender, ref, heights } = started();
    rerender({ chosen: "image" });
    after(TAB_SWITCH.out + TAB_SWITCH.glide / 2);
    heights.now = 240;
    heights.next = 300;
    rerender({ chosen: "colours" });
    expect(result.current.phase).toBe("out");
    after(TAB_SWITCH.out);
    expect(result.current).toEqual({ shown: "colours", phase: "glide" });
    expect(ref.current.style.height).toBe("300px");
  });

  it("fades straight back in when the tab on screen is chosen again before the swap", () => {
    const { result, rerender } = started();
    rerender({ chosen: "image" });
    after(TAB_SWITCH.out / 2);
    rerender({ chosen: "colours" });
    expect(result.current).toEqual({ shown: "colours", phase: "in" });
    after(TAB_SWITCH.in);
    expect(result.current.phase).toBe("idle");
  });

  it("is instant with reduced motion, or when the panels share one height", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const reduced = started();
    reduced.rerender({ chosen: "image" });
    expect(reduced.result.current).toEqual({ shown: "image", phase: "idle" });
    vi.mocked(window.matchMedia).mockReturnValue({ matches: false } as MediaQueryList);
    const shared = started(false);
    shared.rerender({ chosen: "image" });
    expect(shared.result.current).toEqual({ shown: "image", phase: "idle" });
  });
});
