import { expect, it } from "vitest";
import { IMAGE_MAX_BYTES } from "../constants/image.constants";
import { usableFile } from "./usable-file.util";

const file = (type: string, size: number) => new File([new Uint8Array(size)], "a", { type });

it("takes a PNG, JPEG or WebP up to 5 MB, nothing else", () => {
  expect(usableFile(file("image/webp", 10))).toBe(true);
  expect(usableFile(file("image/png", IMAGE_MAX_BYTES))).toBe(true);
  expect(usableFile(file("image/png", IMAGE_MAX_BYTES + 1))).toBe(false);
  expect(usableFile(file("image/gif", 10))).toBe(false);
  expect(usableFile(file("text/plain", 10))).toBe(false);
});
