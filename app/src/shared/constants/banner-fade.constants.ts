/**
 * The darker fade over light colours: the banner's lightest point under the name (its left share, its lower part)
 * is measured on a small copy of the blend; from `lightest` up to white, the shade over the fade grows from none
 * to full.
 */
export const BANNER_FADE = {
  left: 0.4,
  from: 0.55,
  lightest: 0.62,
  /** The small copy measured: enough points to find the light, a sliver of the cost. */
  width: 30,
  height: 10,
} as const;
