import { PERCENT } from "@shared/constants/math.constants";
import type { BannerColour } from "@services/xove-api-service";
import { COLOURS } from "@shared/constants/banner-palette.constants";
import type { PaletteRoll } from "@shared/types/banner-palette.types";
import type { Place } from "../types/banner-place.types";

const inside = (n: number) => Math.min(PERCENT, Math.max(0, n));
const kept = ({ x, y }: Place): Place => ({ x: inside(x), y: inside(y) });
const mirrored = ({ x, y }: Place): Place => ({ x: PERCENT - x, y: PERCENT - y });

/** How far along the line from `a` to `b` a point falls, from 0 to 1. */
function along(p: Place, a: Place, b: Place): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const length = vx * vx + vy * vy;
  return length === 0 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / length));
}

const at = (a: Place, b: Place, t: number): Place => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Whether a dot can move: its place isn't locked, and in Bars neither end is when it's an end. */
export function canMove({ type, count, locks }: PaletteRoll, i: number): boolean {
  const last = count - 1;
  if (locks[i]?.place) return false;
  const isEnd = i === 0 || i === last;
  return !(type === "bars" && count > 1 && isEnd && (locks[0]?.place || locks[last]?.place));
}

/**
 * Bars' ends: the first where it's put, the last mirrored through the middle; a middle colour keeps its share of
 * the line.
 */
function barsMoved({ colours, count }: PaletteRoll, i: number, to: Place): Place[] {
  const last = count - 1;
  const was = colours.map(({ x, y }) => ({ x, y }));
  const [a0 = to, b0 = to] = [was[0], was[last]];
  if (count === COLOURS && i === 1) return was.map((p, k) => (k === 1 ? at(a0, b0, along(to, a0, b0)) : p));
  const a = kept(i === 0 ? to : mirrored(to));
  const b = mirrored(a);
  const share = count === COLOURS && was[1] ? along(was[1], a0, b0) : 0;
  return was.map((p, k) => (k === 0 ? a : k === last ? b : k === 1 && count === COLOURS ? at(a, b, share) : p));
}

/**
 * A dot moved to a place: kept on the cover. In Spotlights it goes where it's put; in Bars the ends mirror each
 * other and a middle colour slides on the line between them. A dot that can't move leaves everything as it was.
 */
export function moved(dots: PaletteRoll, i: number, to: Place): BannerColour[] {
  if (!canMove(dots, i)) return dots.colours;
  const places = dots.type === "bars" && dots.count > 1 ? barsMoved(dots, i, to) : null;
  return dots.colours.map((c, k) => {
    if (places) return { ...c, ...(places[k] ?? c) };
    return k === i ? { ...c, ...kept(to) } : c;
  });
}

/** Where the dots show: Spotlights' where they are; Bars' ends mirrored, the middle on the line. */
export function shownPlaces({ type, count, colours }: PaletteRoll): Place[] {
  const places = colours.slice(0, count).map(({ x, y }) => ({ x, y }));
  const [first] = places;
  if (type !== "bars" || count <= 1 || !first) return places;
  const b = mirrored(first);
  const middle = places[1];
  return places.map((p, k) =>
    k === count - 1 ? b : k === 1 && count === COLOURS && middle ? at(first, b, along(middle, first, b)) : p,
  );
}
