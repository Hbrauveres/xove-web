import type { PaletteRoll } from "@shared/types/banner-palette.types";

/**
 * Whether a roll would change nothing: with one colour, its colour is locked; otherwise every colour in use has its
 * colour, strength and place locked.
 */
export function allKept({ count, locks }: PaletteRoll): boolean {
  const used = locks.slice(0, count);
  if (count === 1) return Boolean(used[0]?.colour);
  return used.every((l) => l.colour && l.strength && l.place);
}
