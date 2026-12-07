/** A 24-bit BMP's layout: its two headers, three bytes a point, each row padded to four bytes. */
export const BMP = {
  /** What every BMP starts with. */
  signature: "BM",
  headerSize: 14,
  infoSize: 40,
  bytesPerPoint: 3,
  rowAlign: 4,
  bitsPerPoint: 24,
  /** Points per metre, about 72 a inch: only a label, browsers ignore it. */
  resolution: 2835,
  /** Where each header field sits, in bytes from the start. */
  at: {
    fileSize: 2,
    pixelsStart: 10,
    infoSize: 14,
    width: 18,
    height: 22,
    planes: 26,
    bits: 28,
    imageSize: 34,
    across: 38,
    down: 42,
  },
  /** Where each channel sits among a point's RGB numbers: a BMP writes them blue, green, red. */
  channel: { red: 0, green: 1, blue: 2 },
  mime: "data:image/bmp;base64,",
} as const;
