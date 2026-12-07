import { PERCENT } from "@shared/constants/math.constants";
import type { BannerColour } from "@services/xove-api-service";
import type { PaletteRoll } from "@shared/types/banner-palette.types";
import type { Place } from "../../../types/banner-place.types";

const inside = (n: number) => Math.min(PERCENT, Math.max(0, n));

/** Whether a dot can move: its place isn't locked. */
export function canMove({ locks }: PaletteRoll, i: number): boolean {
  return !locks[i]?.place;
}

/** A dot moved to a place, kept on the cover; the others stay. A dot that can't move leaves everything as it was. */
export function moved(dots: PaletteRoll, i: number, to: Place): BannerColour[] {
  if (!canMove(dots, i)) return dots.colours;
  return dots.colours.map((c, k) => (k === i ? { ...c, x: inside(to.x), y: inside(to.y) } : c));
}
