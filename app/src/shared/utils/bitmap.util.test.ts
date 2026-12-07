import { describe, expect, it } from "vitest";
import { bitmapUrl } from "./bitmap.util";

const bytesOf = (url: string) => Uint8Array.from(atob(url.split(",")[1] ?? ""), (c) => c.charCodeAt(0));

describe("a bitmap", () => {
  // Two points wide, two high: red, green on top; blue, white below.
  const pixels = new Uint8ClampedArray([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255]);
  const bytes = bytesOf(bitmapUrl(pixels, 2, 2));
  const view = new DataView(bytes.buffer);

  it("is a BMP address with its size in its header", () => {
    expect(bitmapUrl(pixels, 2, 2)).toMatch(/^data:image\/bmp;base64,/);
    expect([bytes[0], bytes[1]]).toEqual([0x42, 0x4d]);
    expect(view.getUint32(2, true)).toBe(bytes.length);
    expect([view.getInt32(18, true), view.getInt32(22, true), view.getUint16(28, true)]).toEqual([2, 2, 24]);
  });

  it("writes the rows from the bottom up, each point blue-green-red, each row padded to four bytes", () => {
    // Bottom row first: blue, white, then 2 bytes of padding; then the top row: red, green.
    expect([...bytes.slice(54, 62)]).toEqual([255, 0, 0, 255, 255, 255, 0, 0]);
    expect([...bytes.slice(62, 68)]).toEqual([0, 0, 255, 0, 255, 0]);
    expect(bytes.length).toBe(54 + 8 * 2);
  });
});
