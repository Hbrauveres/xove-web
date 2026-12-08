import { act, renderHook } from "@testing-library/react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { expect, it } from "vitest";
import { useThumbDrag } from "./use-thumb-drag.hook";

function aBox() {
  const box = document.createElement("div");
  Object.defineProperties(box, { clientHeight: { value: 1000 }, scrollHeight: { value: 2000 } });
  return box;
}

const press = (bar: HTMLElement, button: number) =>
  ({
    button,
    clientY: 0,
    pointerId: 1,
    currentTarget: bar,
    preventDefault: () => undefined,
  }) as unknown as ReactPointerEvent<HTMLElement>;

it("drags only with the main button", () => {
  const box = aBox();
  const bar = document.createElement("div");
  const { result } = renderHook(() => useThumbDrag({ current: box }, false));
  act(() => result.current.onPointerDown(press(bar, 2)));
  expect(result.current.dragging).toBe(false);
});

it("stops following the pointer once it's let go", () => {
  const box = aBox();
  const bar = document.createElement("div");
  const { result } = renderHook(() => useThumbDrag({ current: box }, false));
  act(() => result.current.onPointerDown(press(bar, 0)));
  act(() => {
    bar.dispatchEvent(new Event("pointercancel"));
  });
  expect(result.current.dragging).toBe(false);
  bar.dispatchEvent(Object.assign(new Event("pointermove"), { clientY: 200 }));
  expect(box.scrollTop).toBe(0);
});

it("keeps the same answer while nothing it holds changes", () => {
  const scroller = { current: aBox() };
  const { result, rerender } = renderHook(() => useThumbDrag(scroller, false));
  const once = result.current;
  rerender();
  expect(result.current).toBe(once);
});
