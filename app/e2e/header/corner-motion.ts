// The frame checks for a popup that grows from its button's corner (the bell's list, #323): its top-right
// corner stays put while its width and height grow, and its content shows only once it's still.
import type { LiveFrame } from "../support/track-live.ts";

/** The bell's list, the glass inside it, and its content. */
const LIST = '[role="dialog"][aria-label="Activity"]';
export const CORNER_PARTS = { glass: `${LIST} > *`, content: `${LIST} ul` };

/** Within this many px, two sizes or places are the same. */
const SAME = 1;
/** Below this opacity, content counts as hidden. */
const HIDDEN = 0.05;

const box = (f: LiveFrame, name: string) => f.seen[name]?.box ?? null;
const opacity = (f: LiveFrame, name: string) => (box(f, name) ? (f.seen[name]?.opacity ?? 0) : 0);
/** Its two hairline borders: rolled up, before the first frame of the growth, the glass is only those. */
const BORDERS = 2;
const shown = (f: LiveFrame) =>
  (box(f, "glass")?.w ?? 0) > BORDERS + SAME && (box(f, "glass")?.h ?? 0) > BORDERS + SAME;

/** The frames (by time) where the glass's top-right corner wasn't where it ends: it grows from that corner. */
export function cornerMoves(frames: readonly LiveFrame[], right: number, top: number): number[] {
  return frames
    .filter(shown)
    .filter((f) => {
      const b = box(f, "glass")!;
      return Math.abs(b.x + b.w - right) > SAME || Math.abs(b.y - top) > SAME;
    })
    .map((f) => f.t);
}

/** The frames where the glass's width or height went the wrong way (down while it grows, up while it shrinks). */
export function sizeTurns(frames: readonly LiveFrame[], way: "grow" | "shrink"): number[] {
  const sign = way === "grow" ? 1 : -1;
  const size = (f: LiveFrame) => box(f, "glass") ?? { w: 0, h: 0 };
  return frames
    .filter((f, i) => {
      if (i === 0) return false;
      const [now, before] = [size(f), size(frames[i - 1]!)];
      return sign * (now.w - before.w) < -SAME || sign * (now.h - before.h) < -SAME;
    })
    .map((f) => f.t);
}

/** The frames where the content showed while the glass was smaller than its full size. */
export function contentWhileGrowing(frames: readonly LiveFrame[], full: { w: number; h: number }): number[] {
  return frames
    .filter(shown)
    .filter((f) => {
      const b = box(f, "glass")!;
      return (b.w < full.w - SAME || b.h < full.h - SAME) && opacity(f, "content") > HIDDEN;
    })
    .map((f) => f.t);
}

/** How many frames show the glass between nothing and its full width, strictly: a jump has none. */
export const halfway = (frames: readonly LiveFrame[], full: number): number =>
  frames.filter((f) => shown(f) && box(f, "glass")!.w < full - SAME).length;
