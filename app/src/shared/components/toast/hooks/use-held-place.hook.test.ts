import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useHeldPlace } from "./use-held-place.hook";

/** A box at a place on a 1280 px wide window. */
function aBox(left: number, top: number, width: number) {
  const box = document.createElement("div");
  box.getBoundingClientRect = () => DOMRect.fromRect({ x: left, y: top, width, height: 400 });
  document.body.append(box);
  return box;
}

it("places it over the box, in the page, and again when the window changes", () => {
  window.innerWidth = 1280;
  const box = aBox(200, 60, 880);
  // One ref, as a component holds it.
  const held = { current: box };
  const { result } = renderHook(() => useHeldPlace(held));

  expect(result.current).toEqual({ host: document.body, top: 60, left: 200, right: 200 });
  box.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 60, width: 880, height: 400 });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(result.current).toMatchObject({ left: 100, right: 300 });
  box.remove();
});

it("is nowhere without a box", () => {
  const { result } = renderHook(() => useHeldPlace(undefined));

  expect(result.current).toBeNull();
});
