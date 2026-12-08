import { createRef } from "react";
import { expect, it } from "vitest";
import { boxOf, scrollingElement } from "./scroll-source.util";

it("reads the box given, or the window's own scrolling", () => {
  const scroller = createRef<HTMLElement>() as { current: HTMLElement | null };
  scroller.current = document.createElement("div");
  expect(scrollingElement(scroller, false)).toBe(scroller.current);
  expect(scrollingElement(scroller, true)).toBe(document.scrollingElement);
  expect(scrollingElement(undefined, false)).toBeNull();
});

it("measures what shows, all there is and how far it's scrolled", () => {
  const box = document.createElement("div");
  Object.defineProperties(box, { clientHeight: { value: 400 }, scrollHeight: { value: 900 } });
  box.scrollTop = 120;
  expect(boxOf(box)).toEqual({ client: 400, scroll: 900, top: 120 });
});
