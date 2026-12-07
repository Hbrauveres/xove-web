/** A 24-bit BMP's layout: its two headers, three bytes a point, each row padded to four bytes. */
export const BMP = {
  headerSize: 14,
  infoSize: 40,
  bytesPerPoint: 3,
  rowAlign: 4,
  bitsPerPoint: 24,
  /** Points per metre, about 72 a inch: only a label, browsers ignore it. */
  resolution: 2835,
  mime: "data:image/bmp;base64,",
} as const;
