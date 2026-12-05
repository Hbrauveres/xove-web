/** A range the dice pick from. */
type Range = readonly [number, number];

/** The harmonies and how often each comes up, out of 100 (design decision 7). */
export const HARMONY_WEIGHTS = { neighbours: 40, bridge: 30, softOpposite: 15, oneHue: 10 } as const;

/** How far round the wheel each harmony turns, in degrees. */
export const HARMONY = {
  /** Neighbours: each colour this far on from the last. */
  neighbourStep: [20, 45] as Range,
  /** A bridge: the ends this far apart, the middle halfway. */
  bridgeSpan: [90, 150] as Range,
  /** A soft opposite: the ends this far apart, the middle halfway and calmer. */
  oppositeSpan: [160, 180] as Range,
  oppositeMiddleChroma: 0.8,
  /** One hue: shades a little apart, darker to lighter. */
  oneHueTurns: [0, [10, 18], [20, 30]] as const,
  oneHueLight: [-0.1, 0, 0.12],
} as const;

/** OKLCH: strength and lightness of a roll, how lightness steps along the colours, how much lighter leans warm. */
export const TONE = {
  chroma: [0.12, 0.19] as Range,
  lightStart: [0.58, 0.66] as Range,
  lightStep: [0.04, 0.07] as Range,
  light: [0.45, 0.8] as Range,
  /** Lightness this far from 0.6 turns the hue by `warmth` × the difference. */
  lightCentre: 0.6,
  warmth: 60,
  /** A kept colour's chroma is used, but never under this. */
  keptChromaFloor: 0.1,
} as const;

/** The murky hues: yellows, limes and browns. Never a starting hue; used only light. */
export const MUDDY = { from: 55, to: 135, lightAtLeast: 0.8 } as const;

/** Strength a roll gives a colour, 0 to 100. */
export const STRENGTH = [50, 95] as Range;

/** Spotlights' places, in percent: across, each colour this far on from the last, and down. */
export const SPOT_PLACES = { across: 10, apart: 34, spread: 16, down: [12, 48] as Range } as const;

/** Bars: the first end at this share of the way to the edge (out of 42% across, 38% down); the middle on the line. */
export const BAR_PLACES = {
  reach: [0.8, 1] as Range,
  across: 42,
  down: 38,
  middle: [0.38, 0.62] as Range,
  /** One roll in five is an accent: the middle near an end, a thin stripe. */
  accentOdds: 0.2,
  accentNear: [0.1, 0.18] as Range,
} as const;
