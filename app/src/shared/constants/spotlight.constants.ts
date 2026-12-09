/**
 * One colour's banner under full strength: a spotlight (workspace spec 0296). Distances are on a 3 : 1 banner, its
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
