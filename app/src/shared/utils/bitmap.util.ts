import { BMP } from "../constants/bitmap.constants";

/**
 * A picture as a `data:` address: a plain 24-bit BMP, which every browser shows and which takes a few lines to
 * write (no canvas needed, so it works the same in the tests). `pixels` holds RGB, row by row from the top.
 */
export function bitmapUrl(pixels: Uint8ClampedArray, width: number, height: number): string {
  const { at, channel } = BMP;
  const order = [channel.blue, channel.green, channel.red];
  const row = Math.ceil((width * BMP.bytesPerPoint) / BMP.rowAlign) * BMP.rowAlign;
  const start = BMP.headerSize + BMP.infoSize;
  const bytes = new Uint8Array(start + row * height);
  const view = new DataView(bytes.buffer);
  bytes.set(Array.from(BMP.signature, (c) => c.charCodeAt(0)));
  view.setUint32(at.fileSize, bytes.length, true);
  view.setUint32(at.pixelsStart, start, true);
  view.setUint32(at.infoSize, BMP.infoSize, true);
  view.setInt32(at.width, width, true);
  view.setInt32(at.height, height, true); // positive: the rows go from the bottom up
  view.setUint16(at.planes, 1, true);
  view.setUint16(at.bits, BMP.bitsPerPoint, true);
  view.setUint32(at.imageSize, row * height, true);
  view.setInt32(at.across, BMP.resolution, true);
  view.setInt32(at.down, BMP.resolution, true);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * BMP.bytesPerPoint;
      const to = start + (height - 1 - y) * row + x * BMP.bytesPerPoint;
      order.forEach((channel, k) => (bytes[to + k] = pixels[from + channel] ?? 0));
    }
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return BMP.mime + btoa(text);
}
