import { expect, it } from "vitest";
import { underFace } from "./under-face.util";

it("is the banner's bottom middle, where the face sits, and nowhere else", () => {
  expect(underFace({ x: 50, y: 90 })).toBe(true);
  expect(underFace({ x: 50, y: 30 })).toBe(false);
  expect(underFace({ x: 10, y: 90 })).toBe(false);
  expect(underFace({ x: 90, y: 90 })).toBe(false);
});
