import { expect, it } from "vitest";
import { rowAt } from "./row-at.util";

const rows = [
  { top: 0, bottom: 40 },
  { top: 44, bottom: 84 },
];

it("finds the row under the pointer, none in a gap or past the list", () => {
  expect(rowAt(rows, 10)).toBe(0);
  expect(rowAt(rows, 60)).toBe(1);
  expect(rowAt(rows, 42)).toBeNull();
  expect(rowAt(rows, 200)).toBeNull();
});
