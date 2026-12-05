/** A channel's range in `#rrggbb`, how a hex code is read, and sRGB's gamma (below `linearBelow`, linear). */
export const SRGB = {
  max: 255,
  radix: 16,
  digits: 2,
  redShift: 16,
  greenShift: 8,
  linearBelow: 0.04045,
  encodeBelow: 0.0031308,
  slope: 12.92,
  offset: 0.055,
  power: 2.4,
} as const;

/** HSL's wheel in sixths, and its scale: hue in degrees, saturation and lightness in percent. */
export const HSL = {
  sector: 60,
  sectors: 6,
  greenStart: 2,
  blueStart: 4,
  twelfth: 30,
  twelfths: 12,
  rise: 3,
  fall: 9,
  redAt: 0,
  greenAt: 8,
  blueAt: 4,
  percent: 100,
  /** Lightness is the middle of the brightest and darkest channel; saturation compares the span with it. */
  halves: 2,
} as const;

/** Björn Ottosson's OKLab matrices, row by row: linear sRGB → LMS, LMS → OKLab, and back. */
export const OKLAB = {
  toLms: {
    x: { a: 0.4122214708, b: 0.5363325363, c: 0.0514459929 },
    y: { a: 0.2119034982, b: 0.6806995451, c: 0.1073969566 },
    z: { a: 0.0883024619, b: 0.2817188376, c: 0.6299787005 },
  },
  toLab: {
    x: { a: 0.2104542553, b: 0.793617785, c: -0.0040720468 },
    y: { a: 1.9779984951, b: -2.428592205, c: 0.4505937099 },
    z: { a: 0.0259040371, b: 0.7827717662, c: -0.808675766 },
  },
  fromLab: {
    x: { a: 1, b: 0.3963377774, c: 0.2158037573 },
    y: { a: 1, b: -0.1055613458, c: -0.0638541728 },
    z: { a: 1, b: -0.0894841775, c: -1.291485548 },
  },
  toRgb: {
    x: { a: 4.0767416621, b: -3.3077115913, c: 0.2309699292 },
    y: { a: -1.2684380046, b: 2.6097574011, c: -0.3413193965 },
    z: { a: -0.0041960863, b: -0.7034186147, c: 1.707614701 },
  },
  cube: 3,
} as const;

/** How a colour outside the screen's range is brought in: its chroma lowered by this step until it fits. */
export const GAMUT = { step: 0.002, slack: 0.0005 } as const;

/** Degrees in a turn and in half of one. */
export const TURN = 360;
export const HALF_TURN = 180;
