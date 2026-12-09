import { expect, it } from "vitest";
import { landingOf, slideBy } from "./row-slide.util";

const tops = [0, 56, 112, 168];

it("slides the rows between up one place when a row goes down, and settles it on its new place", () => {
  expect([0, 1, 2, 3].map((r) => slideBy(tops, 1, 3, r))).toEqual([0, 112, -56, -56]);
});

it("slides the rows between down one place when a row goes up", () => {
  expect([0, 1, 2, 3].map((r) => slideBy(tops, 2, 0, r))).toEqual([56, 56, -112, 0]);
});

it("keeps an uneven gap: each row takes its neighbour's own top", () => {
  expect(slideBy([0, 56, 124], 0, 2, 2)).toBe(-68);
});

it("moves nothing while the row is over its own place", () => {
  expect([0, 1, 2, 3].map((r) => slideBy(tops, 2, 2, r))).toEqual([0, 0, 0, 0]);
});

it("lands where the dragged row's middle is, kept inside the list", () => {
  const rows = tops.map((t) => ({ top: t, bottom: t + 48 }));
  expect(landingOf(rows, 1, 0)).toBe(1);
  expect(landingOf(rows, 1, 60)).toBe(2);
  expect(landingOf(rows, 1, -500)).toBe(0);
  expect(landingOf(rows, 1, 500)).toBe(3);
});
