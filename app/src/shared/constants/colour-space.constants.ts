/** sRGB's gamma: below this, the channel is linear. */
export const SRGB = { linearBelow: 0.04045, encodeBelow: 0.0031308, slope: 12.92, offset: 0.055, power: 2.4 } as const;

/** Björn Ottosson's OKLab matrices: linear sRGB → LMS, LMS → OKLab, and back. */
export const OKLAB = {
  toLms: [
    [0.4122214708, 0.5363325363, 0.0514459929],
    [0.2119034982, 0.6806995451, 0.1073969566],
    [0.0883024619, 0.2817188376, 0.6299787005],
  ],
  toLab: [
    [0.2104542553, 0.793617785, -0.0040720468],
    [1.9779984951, -2.428592205, 0.4505937099],
    [0.0259040371, 0.7827717662, -0.808675766],
  ],
  fromLab: [
    [1, 0.3963377774, 0.2158037573],
    [1, -0.1055613458, -0.0638541728],
    [1, -0.0894841775, -1.291485548],
  ],
  toRgb: [
    [4.0767416621, -3.3077115913, 0.2309699292],
    [-1.2684380046, 2.6097574011, -0.3413193965],
    [-0.0041960863, -0.7034186147, 1.707614701],
  ],
} as const;

/** How a colour outside the screen's range is brought in: its chroma lowered by this step until it fits. */
export const GAMUT = { step: 0.002, slack: 0.0005 } as const;

/** Degrees in a turn. */
export const TURN = 360;
