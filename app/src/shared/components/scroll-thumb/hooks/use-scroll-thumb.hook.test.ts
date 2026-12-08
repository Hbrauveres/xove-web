import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useScrollThumb } from "./use-scroll-thumb.hook";

function aBox(client: number, scroll: number) {
  const box = document.createElement("div");
  Object.defineProperties(box, { clientHeight: { value: client }, scrollHeight: { value: scroll } });
  return box;
}

it("measures the box as it opens and redraws only when the bar changes", () => {
  const box = aBox(1000, 2000);
  const scroller = { current: box };
  const content = { current: null };
  const { result } = renderHook(() => useScrollThumb(scroller, content, false));
  const first = result.current.thumb;
  expect(first).toEqual({ shown: true, length: 484, offset: 16 });
  act(() => {
    box.dispatchEvent(new Event("scroll"));
  });
  expect(result.current.thumb).toBe(first);
});

it("lets go of the box and the window when it's gone", () => {
  const box = aBox(1000, 2000);
  const holder = document.createElement("div");
  holder.append(box);
  const leftBox = vi.spyOn(box, "removeEventListener");
  const leftHolder = vi.spyOn(holder, "removeEventListener");
  const leftWindow = vi.spyOn(window, "removeEventListener");
  const { unmount } = renderHook(() => useScrollThumb({ current: box }, { current: null }, false));
  unmount();
  expect(leftBox).toHaveBeenCalledWith("scroll", expect.any(Function));
  expect(leftWindow).toHaveBeenCalledWith("resize", expect.any(Function));
  expect(leftHolder).toHaveBeenCalledWith("pointerenter", expect.any(Function));
  expect(leftHolder).toHaveBeenCalledWith("pointerleave", expect.any(Function));
});

it("stays lit while the pointer is anywhere over the box's holder, the bar beside the box included", () => {
  const box = aBox(1000, 2000);
  const holder = document.createElement("div");
  holder.append(box);
  const { result } = renderHook(() => useScrollThumb({ current: box }, { current: null }, false));
  act(() => {
    holder.dispatchEvent(new Event("pointerenter"));
  });
  expect(result.current.lit).toBe(true);
  act(() => {
    box.dispatchEvent(new Event("pointerleave"));
  });
  expect(result.current.lit).toBe(true);
  act(() => {
    holder.dispatchEvent(new Event("pointerleave"));
  });
  expect(result.current.lit).toBe(false);
});

it("keeps the same answer while nothing it holds changes", () => {
  const box = aBox(1000, 2000);
  const { result, rerender } = renderHook(() => useScrollThumb({ current: box }, { current: null }, false));
  const once = result.current;
  rerender();
  expect(result.current).toBe(once);
});
