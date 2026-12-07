import { BMP } from "../constants/bitmap.constants";

/**
 * A picture as a `data:` address: a plain 24-bit BMP, which every browser shows and which takes a few lines to
 * write (no canvas needed, so it works the same in the tests). `pixels` holds RGB, row by row from the top.
 */
export function bitmapUrl(pixels: Uint8ClampedArray, width: number, height: number): string {
  const row = Math.ceil((width * BMP.bytesPerPoint) / BMP.rowAlign) * BMP.rowAlign;
  const start = BMP.headerSize + BMP.infoSize;
  const bytes = new Uint8Array(start + row * height);
  const view = new DataView(bytes.buffer);
  bytes.set([0x42, 0x4d]); // "BM"
  view.setUint32(2, bytes.length, true);
  view.setUint32(10, start, true);
  view.setUint32(14, BMP.infoSize, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // positive: the rows go from the bottom up
  view.setUint16(26, 1, true);
  view.setUint16(28, BMP.bitsPerPoint, true);
  view.setUint32(34, row * height, true);
  view.setInt32(38, BMP.resolution, true);
  view.setInt32(42, BMP.resolution, true);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * BMP.bytesPerPoint;
      const to = start + (height - 1 - y) * row + x * BMP.bytesPerPoint;
      bytes[to] = pixels[from + 2] ?? 0; // blue, green, red
      bytes[to + 1] = pixels[from + 1] ?? 0;
      bytes[to + 2] = pixels[from] ?? 0;
    }
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return BMP.mime + btoa(text);
}
