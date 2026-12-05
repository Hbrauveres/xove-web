import type { PaletteRoll } from "@shared/types/banner-palette.types";

/**
 * Whether a roll would change nothing: with one colour, its colour is locked; otherwise every colour in use has its
 * colour, strength and place locked (in Bars, an end's place is kept when either end's is).
 */
export function allKept({ type, count, locks }: PaletteRoll): boolean {
  const used = locks.slice(0, count);
  if (count === 1) return Boolean(used[0]?.colour);
  const last = count - 1;
  const endKept = type === "bars" && Boolean(locks[0]?.place || locks[last]?.place);
  return used.every((l, i) => l.colour && l.strength && (l.place || (endKept && (i === 0 || i === last))));
}
