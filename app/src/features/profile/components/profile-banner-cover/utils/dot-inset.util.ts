import { EDGE } from "../../../constants/banner-place.constants";
import { HALF } from "../../../constants/crop.constants";
import type { Place } from "../../../types/banner-place.types";

/**
 * A place kept half a dot in from the cover's edges, so the whole dot shows and can be grabbed again, even under
 * the card's rounded corners. `dot` is the dot's width, in the page's pixels; an unsized cover keeps it as it is.
 */
export function insetPlace(place: Place, cover: { width: number; height: number }, dot: number): Place {
  const half = dot * HALF;
  const across = cover.width ? (half / cover.width) * EDGE : 0;
  const down = cover.height ? (half / cover.height) * EDGE : 0;
  return {
    x: Math.min(EDGE - across, Math.max(across, place.x)),
    y: Math.min(EDGE - down, Math.max(down, place.y)),
  };
}
