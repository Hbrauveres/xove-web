import { expect, it } from "vitest";
import { sameThumb, scrollPerPixel, thumbOf } from "./thumb-geometry.util";

const box = (top: number) => ({ client: 1000, scroll: 2000, top });

it("hides the bar when everything fits", () => {
  expect(thumbOf({ client: 800, scroll: 800, top: 0 }, 16).shown).toBe(false);
});

it("is as long as the share that shows, clear of the box's ends", () => {
  const top = thumbOf(box(0), 16);
  expect(top).toEqual({ shown: true, length: 484, offset: 16 });
  const end = thumbOf(box(1000), 16);
  expect(end.offset + end.length).toBe(1000 - 16);
});

it("follows the scroll, half way down at half the scroll", () => {
  expect(thumbOf(box(500), 16).offset).toBe(16 + (968 - 484) / 2);
});

it("is never shorter than a grip on a very long page", () => {
  expect(thumbOf({ client: 500, scroll: 100000, top: 0 }, 16).length).toBe(32);
});

it("stays inside the track when the page bounces past its ends", () => {
  expect(thumbOf(box(-40), 16).offset).toBe(16);
  expect(thumbOf(box(1040), 16).offset).toBe(16 + 484);
});

it("scrolls the box in step with the dragged bar", () => {
  expect(scrollPerPixel(box(0), 16)).toBeCloseTo(1000 / 484);
  expect(scrollPerPixel({ client: 800, scroll: 800, top: 0 }, 16)).toBe(0);
});

it("tells two equal bars apart from different ones", () => {
  expect(sameThumb(thumbOf(box(0), 16), thumbOf(box(0), 16))).toBe(true);
  expect(sameThumb(thumbOf(box(0), 16), thumbOf(box(10), 16))).toBe(false);
});
