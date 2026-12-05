/** A banner's shape, wide to tall (the picture is cropped to 1500 × 500): Bars are drawn for it. */
export const BANNER_ASPECT = 3;

/** The lightest a colour is drawn (HSL lightness, percent), so the white name on it stays readable. */
export const DEEPEST_LIGHT = 62;

/**
 * Spotlights: each colour's soft light over a ground of the colours. The strength (k, 0 to 1) sets how bright the
 * light is, from none at 0; the light fades out along one smooth curve, so it never shows an edge.
 */
export const SPOT = {
  /** The light's width and height in percent: base + k × grow. */
  width: { base: 55, grow: 30 },
  height: { base: 100, grow: 40 },
  /** Its alpha at the centre: k × this, at most 1 (almost full colour from about 70%). */
  brightness: 1.3,
  /** The fade: alpha × (1 − distance)^power, written as this many stops. */
  fadePower: 2,
  fadeStops: 6,
  /** The ground: each colour at this share of its brightness, in a gradient at this angle. */
  groundShare: 0.5,
  groundAngle: 120,
} as const;

/**
 * Bars: each colour holds a flat band up to this half-width (percent of the line, at full strength), never more
 * than this share of the gap to its neighbours.
 */
export const BAND = { halfWidth: 8, gapShare: 0.4 } as const;

/** A strength, a place or a stop: 0 to 100. */
export const PERCENT = 100;

/** How a stop's alpha is written: this many decimals. */
export const ALPHA_DECIMALS = 2;

/** The middle of the banner, as a share of its width or height. */
export const MIDDLE = 0.5;
