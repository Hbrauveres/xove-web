import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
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

it("lets go of the box when it's gone", () => {
  const box = aBox(1000, 2000);
  const { result, unmount } = renderHook(() => useScrollThumb({ current: box }, { current: null }, false));
  unmount();
  box.scrollTop = 1000;
  box.dispatchEvent(new Event("scroll"));
  expect(result.current.thumb.offset).toBe(16);
});
