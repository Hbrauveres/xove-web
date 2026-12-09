import { HALF, PERCENT } from "@shared/constants/math.constants";
import { BANNER_ASPECT } from "@shared/constants/banner-paint.constants";
import { underFace } from "@shared/utils/under-face.util";
import { SPOT_GRID } from "../constants/emptiest-spot.constants";
import type { Place } from "../../../types/banner-place.types";

/** How far apart two places are on the 3 : 1 cover, its height as 1. */
const apart = (a: Place, b: Place) => Math.hypot(((a.x - b.x) / PERCENT) * BANNER_ASPECT, (a.y - b.y) / PERCENT);

/**
 * The emptiest spot of the cover: of a grid of places, never under the picture, the one farthest from the nearest
 * of the given dots (the first such, so the same dots always give the same spot). With no dot, the middle.
 */
export function emptiestSpot(dots: Place[]): Place {
  const middle = { x: PERCENT * HALF, y: PERCENT * HALF };
  if (dots.length === 0) return middle;
  let best = middle;
  let room = -1;
  for (let j = 0; j < SPOT_GRID.down; j++)
    for (let i = 0; i < SPOT_GRID.across; i++) {
      const spot = { x: (i / (SPOT_GRID.across - 1)) * PERCENT, y: (j / (SPOT_GRID.down - 1)) * PERCENT };
      if (underFace(spot)) continue;
      const nearest = Math.min(...dots.map((d) => apart(spot, d)));
      if (nearest > room) [best, room] = [spot, nearest];
    }
  return best;
}
