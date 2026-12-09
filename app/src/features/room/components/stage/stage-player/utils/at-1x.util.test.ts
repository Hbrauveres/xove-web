import { expect, it } from "vitest";
import { at1x } from "./at-1x.util";

it("brings a width measured in a 2× room back to 1×, so the row folds as it would at 1080p", () => {
  expect(at1x(1600, 2)).toBe(800);
});

it("keeps an unknown width unknown", () => {
  expect(at1x(null, 2)).toBeNull();
});
