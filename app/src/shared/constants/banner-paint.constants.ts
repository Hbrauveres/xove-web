/** A banner's shape, wide to tall (the picture is cropped to 1500 × 500): Bars are drawn for it. */
export const BANNER_ASPECT = 3;

/** The lightest a colour is drawn (HSL lightness, percent), so the white name on it stays readable. */
export const DEEPEST_LIGHT = 62;

/** Spotlights: each colour's soft light, sized and lit by its strength (k, 0 to 1), over a ground of the colours. */
export const SPOT = {
  /** The light's width and height in percent: base + k × grow. */
  width: { base: 35, grow: 40 },
  height: { base: 60, grow: 60 },
  /** Its alpha at the centre and halfway (45%): base + k × grow, the centre at most 1. */
  centre: { base: 0.6, grow: 0.55 },
  middle: { base: 0.3, grow: 0.35 },
  middleAt: 45,
  /** The ground: each colour at this share of its brightness, in a gradient at this angle. */
  groundShare: 0.5,
  groundAngle: 120,
} as const;

/** Bars: each colour holds a flat band up to this half-width (percent of the line, at full strength), never more than this share of the gap to its neighbours. */
export const BAND = { halfWidth: 8, gapShare: 0.4 } as const;
