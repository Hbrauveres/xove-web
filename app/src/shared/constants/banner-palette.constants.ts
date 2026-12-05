import { HALF, PERCENT } from "./math.constants";
import type { HarmonyName } from "../types/banner-palette.types";

/** How many colours a banner has at most: the dice always roll all three. */
export const COLOURS = 3;

/** Even odds: a coin. */
export const COIN = 0.5;

/** The middle of the banner and its far edge, in percent. */
export const MIDDLE = PERCENT * HALF;

/** The harmonies and how often each comes up, out of 100. */
export const HARMONY_WEIGHTS: readonly { name: HarmonyName; weight: number }[] = [
  { name: "neighbours", weight: 40 },
  { name: "bridge", weight: 30 },
  { name: "softOpposite", weight: 15 },
  { name: "oneHue", weight: 10 },
];

/** How far round the wheel each harmony turns, in degrees. */
export const HARMONY = {
  /** Neighbours: each colour this far on from the last. */
  neighbourStep: { from: 20, to: 45 },
  /** A bridge: the ends this far apart, the middle halfway. */
  bridgeSpan: { from: 90, to: 150 },
  /** A soft opposite: the ends this far apart, the middle halfway and calmer. */
  oppositeSpan: { from: 160, to: 180 },
  oppositeMiddleChroma: 0.8,
  /** One hue: shades a little apart, darker to lighter. */
  oneHue: [
    { turn: { from: 0, to: 0 }, light: -0.1 },
    { turn: { from: 10, to: 18 }, light: 0 },
    { turn: { from: 20, to: 30 }, light: 0.12 },
  ],
} as const;

/** OKLCH: strength and lightness of a roll, how lightness steps along the colours, how much lighter leans warm. */
export const TONE = {
  chroma: { from: 0.12, to: 0.19 },
  lightStart: { from: 0.58, to: 0.66 },
  lightStep: { from: 0.04, to: 0.07 },
  light: { from: 0.45, to: 0.8 },
  /** Lightness this far from 0.6 turns the hue by `warmth` × the difference. */
  lightCentre: 0.6,
  warmth: 60,
  /** A kept colour's chroma is used, but never under this. */
  keptChromaFloor: 0.1,
} as const;

/** The murky hues: yellows, limes and browns. Never a starting hue; used only light. */
export const MUDDY = { from: 55, to: 135, lightAtLeast: 0.8 } as const;

/** Strength a roll gives a colour, 0 to 100. */
export const STRENGTH = { from: 50, to: 95 } as const;

/** Spotlights' places, in percent: across, each colour this far on from the last, and down. */
export const SPOT_PLACES = { across: 10, apart: 34, spread: 16, down: { from: 12, to: 48 } } as const;

/** Bars: the first end at this share of the way to the edge (out of 42% across, 38% down); the middle on the line. */
export const BAR_PLACES = {
  reach: { from: 0.8, to: 1 },
  across: 42,
  down: 38,
  middle: { from: 0.38, to: 0.62 },
  /** One roll in five is an accent: the middle near an end, a thin stripe. */
  accentOdds: 0.2,
  accentNear: { from: 0.1, to: 0.18 },
} as const;
