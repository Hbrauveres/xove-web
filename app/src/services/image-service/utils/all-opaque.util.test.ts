import { expect, it } from "vitest";
import { allOpaque } from "./all-opaque.util";

it("says a crop is opaque only when every pixel is", () => {
  expect(allOpaque(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255]))).toBe(true);
  expect(allOpaque(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 128]))).toBe(false);
});
