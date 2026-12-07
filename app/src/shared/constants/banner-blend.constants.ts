/** The banner's blend, from dot to dot. Distances are on a 3 : 1 banner, its height as 1. */
export const BLEND = {
  /** The picture's size in points: stretched to the banner, smooth at any size. */
  width: 150,
  height: 50,
  /** Strength's shift: 100 against 0 moves the middle of a gradient this share of the half toward the weaker dot. */
  shift: 0.7,
  /** The shortest gradient: two dots closer than this mix their colours instead of meeting in a line. */
  shortest: 0.6,
  /** How smoothly each colour's share passes from one pair of dots to the next, where three meet. */
  smooth: 0.12,
} as const;
