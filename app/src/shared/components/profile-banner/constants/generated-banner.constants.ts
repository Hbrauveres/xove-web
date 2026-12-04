/** FNV-1a's start and prime, then the mixer's multipliers: the same series for the same code. */
export const HASH = {
  offset: 2166136261,
  prime: 16777619,
  mixA: 2246822507,
  mixB: 3266489909,
  shiftA: 15,
  shiftB: 13,
  shiftC: 16,
  range: 4294967296,
} as const;

/** The colour wheel, in degrees. */
export const WHEEL = 360;

/** A range the dice pick from: `{ from, to }`. */
export type Range = { readonly from: number; readonly to: number };

/** How the gradient turns: the odds of each choice, and how far round the wheel each colour sits. */
export const BANNER = {
  /** The odds it turns one way round the wheel, of three colours rather than two, of a second light. */
  oddsClockwise: 0.5,
  oddsThree: 0.6,
  oddsSecondLight: 0.6,
  secondHue: { from: 50, to: 70 },
  thirdHue: { from: 110, to: 140 },
  angle: { from: 110, to: 140 },
  /** The stops: dark at their own hue, lighter as it turns. */
  three: ["55% 26%", "60% 42%", "70% 58%"],
  threeMiddle: "55%",
  two: ["55% 28%", "68% 54%"],
} as const;

/** A light's place and size on the banner, in percent: across, down, wide, tall. */
export const LIGHTS = {
  main: { x: { from: 55, to: 85 }, y: { from: 10, to: 35 }, w: { from: 45, to: 60 }, h: { from: 70, to: 90 } },
  second: { x: { from: 8, to: 33 }, y: { from: 5, to: 25 }, w: { from: 35, to: 45 }, h: { from: 60, to: 75 } },
} as const;

/** A light's glow: saturated, never near white, eased out over a wide radius. */
export const GLOW = "85%";
export const GLOW_STOPS = ["64% / 0.42", "60% / 0.2) 40%", "58% / 0.06) 70%"] as const;
