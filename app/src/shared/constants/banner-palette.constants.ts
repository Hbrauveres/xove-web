import type { HarmonyName } from "../types/banner-palette.types";

/** How many colours a banner has at most: the dice always roll all three. */
export const COLOURS = 3;

/** Even odds: a coin. */
export const COIN = 0.5;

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

/**
 * The dice's places (workspace spec 0296): anywhere on the banner, across and down (in percent), at least `apart`
 * from every other colour (on a 3 : 1 banner, its height as 1), never in the editor's picture's place (the middle at
 * the bottom), tried up to `tries` times each.
 */
export const SPOT_PLACES = {
  across: { from: 6, to: 94 },
  down: { from: 8, to: 92 },
  apart: 0.45,
  face: { across: { from: 38, to: 62 }, below: 66 },
  tries: 60,
} as const;
