// What the people drawer's and a card's frames must show (F-people.18–.21), as plain checks over the
// frames `trackLive` recorded: each returns what broke, empty when the motion kept its order.
import type { LiveFrame } from "../support/track-live.ts";

/** The drawer, its stage and its content, as `trackLive` finds them. */
const DRAWER = 'aside[aria-label="People in this room"]';
export const DRAWER_PARTS = {
  stage: '[aria-label="Shared screen"]',
  drawer: DRAWER,
  /** The drawer's place, whose one row grows to unroll it. */
  unroll: `:has(> ${DRAWER})`,
  content: `${DRAWER} [role="tablist"]`,
};

/** A place in the drawer marked for tracking, and what it shows (the row or the card). */
export const PLACE = { place: '[data-tracked="place"]', content: '[data-tracked="place"] > *' };

/** Within this many px, two sizes or places are the same (a rolled-up drawer still shows its 2 px of border). */
const SAME = 2;
/** An opacity under this is hidden. */
const HIDDEN = 0.05;

const h = (f: LiveFrame, name: string) => f.seen[name]?.box?.h ?? 0;
const x = (f: LiveFrame, name: string) => f.seen[name]?.box?.x ?? 0;
const opacity = (f: LiveFrame, name: string) => (f.seen[name]?.box ? (f.seen[name]?.opacity ?? 0) : 0);

/** The frames (by time) where the stage was between its places at the start and the end while the drawer had height. */
export function drawerWhileStageMoves(frames: readonly LiveFrame[]): number[] {
  const [from, to] = [x(frames[0]!, "stage"), x(frames.at(-1)!, "stage")];
  const moving = (f: LiveFrame) => Math.abs(x(f, "stage") - from) > SAME && Math.abs(x(f, "stage") - to) > SAME;
  return frames.filter((f) => moving(f) && h(f, "drawer") > SAME).map((f) => f.t);
}

/** The frames where the drawer was between folded and open while its content showed. */
export function contentWhileMoving(frames: readonly LiveFrame[], open: number): number[] {
  return frames
    .filter((f) => h(f, "drawer") > SAME && h(f, "drawer") < open - SAME && opacity(f, "content") > HIDDEN)
    .map((f) => f.t);
}

/** The frames (by time) where the drawer's content was fading while a card was still taller than its row. */
export const drawerBeforeCard = (frames: readonly LiveFrame[], row: number): number[] =>
  frames.filter((f) => h(f, "place") > row + SAME && opacity(f, "content") < 1 - HIDDEN).map((f) => f.t);

/** Whether an element was in a transition of a property on any frame: it glided, rather than jumped. */
export const glided = (frames: readonly LiveFrame[], name: string, property: string): boolean =>
  frames.some((f) => f.seen[name]?.gliding.includes(property));

/** How many frames show a height between two, strictly: a glide has several, a jump none. */
export const between = (frames: readonly LiveFrame[], name: string, low: number, high: number): number =>
  frames.filter((f) => h(f, name) > low + SAME && h(f, name) < high - SAME).length;

/** The frames where a height went down (when it may only grow) or up (when it may only shrink). */
export function turns(frames: readonly LiveFrame[], name: string, way: "grow" | "shrink"): number[] {
  const sign = way === "grow" ? 1 : -1;
  return frames.filter((f, i) => i > 0 && sign * (h(f, name) - h(frames[i - 1]!, name)) < -SAME).map((f) => f.t);
}

/** The frames where the drawer's top edge moved: it unrolls down from its top, which stays put. */
export function topMoves(frames: readonly LiveFrame[]): number[] {
  const tops = frames.filter((f) => h(f, "drawer") > SAME).map((f) => ({ t: f.t, y: f.seen.drawer!.box!.y }));
  const first = tops[0]?.y ?? 0;
  return tops.filter((p) => Math.abs(p.y - first) > SAME).map((p) => p.t);
}

/** When a place first grew past a row's height, in ms after the first frame; -1 when it never did. */
export function firstGrowth(frames: readonly LiveFrame[], row: number): number {
  const at = frames.find((f) => h(f, "place") > row + SAME);
  return at ? at.t - (frames[0]?.t ?? 0) : -1;
}

/** The frames where a place wasn't at its final height while what it shows was visible. */
export function shownBeforeSettled(frames: readonly LiveFrame[], from: number, to: number): number[] {
  return frames
    .filter((f) => Math.abs(h(f, "place") - to) > SAME && Math.abs(h(f, "place") - from) > SAME)
    .filter((f) => opacity(f, "content") > HIDDEN)
    .map((f) => f.t);
}

/** The frames where a folding card's shape wasn't in its colour while it was neither a row nor shown whole. */
export function shapeLost(frames: readonly LiveFrame[], row: number, colour: string): number[] {
  return frames
    .filter((f) => h(f, "place") > row + SAME && opacity(f, "content") < 1 - HIDDEN)
    .filter((f) => f.seen.place?.background !== colour)
    .map((f) => f.t);
}
