import { renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import * as motion from "@shared/utils/reduced-motion.util";
import { HEIGHT_GLIDE_MS } from "../constants/profile-banner-colours.constants";
import { useHeightGlide } from "./use-height-glide.hook";

/** A holder whose height is whatever `tall` says, as the page would lay it out. */
function holder(tall: { now: number }) {
  const el = document.createElement("div");
  const seen: string[] = [];
  Object.defineProperty(el, "offsetHeight", { get: () => (el.style.height ? parseFloat(el.style.height) : tall.now) });
  const set = el.style.setProperty.bind(el.style);
  vi.spyOn(el.style, "setProperty").mockImplementation((name, value) => {
    seen.push(String(value));
    set(name, value);
  });
  return { el, seen };
}

afterEach(() => vi.useRealTimers());

it("glides from the old height to the new one when the count changes, then lets go", () => {
  vi.useFakeTimers();
  const tall = { now: 200 };
  const { el, seen } = holder(tall);
  const { rerender } = renderHook(({ size }) => useHeightGlide({ current: el }, size), { initialProps: { size: 3 } });
  expect(seen).toEqual([]);

  tall.now = 120;
  rerender({ size: 1 });
  expect(seen).toEqual(["200px", "120px"]);
  vi.advanceTimersByTime(HEIGHT_GLIDE_MS);
  expect(el.style.height).toBe("");
});

it("jumps with reduced motion", () => {
  vi.spyOn(motion, "reducedMotion").mockReturnValue(true);
  const tall = { now: 200 };
  const { el, seen } = holder(tall);
  const { rerender } = renderHook(({ size }) => useHeightGlide({ current: el }, size), { initialProps: { size: 3 } });
  tall.now = 120;
  rerender({ size: 1 });
  expect(seen).toEqual([]);
});
