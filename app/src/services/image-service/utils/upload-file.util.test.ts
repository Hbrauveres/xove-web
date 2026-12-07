import { expect, it } from "vitest";
import { sentAsIs } from "./upload-file.util";

it("sends a PNG or a JPEG as it is, and redraws a WebP", () => {
  expect(sentAsIs(new Blob([], { type: "image/png" }))).toBe(true);
  expect(sentAsIs(new Blob([], { type: "image/jpeg" }))).toBe(true);
  expect(sentAsIs(new Blob([], { type: "image/webp" }))).toBe(false);
});
