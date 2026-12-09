/**
 * One colour's banner under full strength: a spotlight. Distances are on a 3 : 1 banner, its
 * height as 1, from its middle.
 */
export const SPOTLIGHT = {
  /** The border it fades to: an oval through a little past the banner's corners (this many times their distance). */
  pastCorners: 1.04,
  /** At strength 0 the border keeps this share of the colour's lightness (never black)… */
  lightFloor: 0.45,
  /** …and of its colourfulness (never grey). */
  chromaFloor: 0.6,
} as const;

/** Smoothstep's numbers: 3t² − 2t³. */
export const SMOOTHSTEP = { square: 3, cube: 2 } as const;

/** The quadratic formula's numbers: (−b + √(b² − 4ac)) / 2a. */
export const QUADRATIC = { two: 2, four: 4 } as const;
