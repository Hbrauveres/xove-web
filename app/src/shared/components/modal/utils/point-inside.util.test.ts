import { expect, it } from "vitest";
import { pointInside } from "./point-inside.util";

it("counts a point inside a box, its edges included, and not one past them", () => {
  const box = new DOMRect(10, 20, 100, 50);
  expect(pointInside(box, 10, 20)).toBe(true);
  expect(pointInside(box, 110, 70)).toBe(true);
  expect(pointInside(box, 9, 40)).toBe(false);
  expect(pointInside(box, 60, 71)).toBe(false);
});
