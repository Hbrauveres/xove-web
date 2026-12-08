import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useLayerBarState } from "./use-layer-bar-state.hook";

function aLayer() {
  const box = document.createElement("div");
  box.innerHTML = "<h1>Marina</h1>";
  const name = box.querySelector("h1")!;
  const bar = document.createElement("div");
  vi.spyOn(bar, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 16, 800, 56));
  return { box, name, bar };
}

const scrollTo = (box: HTMLElement, top: number) =>
  act(() => {
    box.scrollTop = top;
    box.dispatchEvent(new Event("scroll"));
  });

it("follows the layer's scrolling: slim once scrolled, named once the name is under the bar", () => {
  const { box, name, bar } = aLayer();
  const nameBox = vi.spyOn(name, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 300, 200, 40));
  const { result } = renderHook(() => useLayerBarState({ current: box }, { current: bar }, true));
  expect(result.current).toEqual({ scrolled: false, named: false });
  scrollTo(box, 40);
  expect(result.current).toEqual({ scrolled: true, named: false });
  nameBox.mockReturnValue(new DOMRect(0, 20, 200, 40));
  scrollTo(box, 320);
  expect(result.current).toEqual({ scrolled: true, named: true });
  scrollTo(box, 0);
  nameBox.mockReturnValue(new DOMRect(0, 300, 200, 40));
  scrollTo(box, 0);
  expect(result.current).toEqual({ scrolled: false, named: false });
});

it("keeps the same state object while nothing it shows changes", () => {
  const { box, bar } = aLayer();
  const { result } = renderHook(() => useLayerBarState({ current: box }, { current: bar }, false));
  scrollTo(box, 40);
  const once = result.current;
  scrollTo(box, 80);
  expect(result.current).toBe(once);
});
