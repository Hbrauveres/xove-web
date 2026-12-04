import { PAGE_LOAD } from "@shared/constants/page-load.constants";
import type { ScreenPlace, ScreenState, UnderneathAddress } from "@shared/types/screen-state.types";

/** The room's address. */
const ROOM_PATH = "/room";

/** A field of something read from the history, unknown until checked; undefined on a non-object. */
const fieldOf = (value: unknown, key: string): unknown =>
  typeof value === "object" && value !== null ? Reflect.get(value, key) : undefined;

const textOr = (value: unknown, otherwise: string) => (typeof value === "string" ? value : otherwise);

/**
 * What a history entry keeps underneath its screen, or null: opened alone (a link, a bookmark),
 * or in an earlier page load (a reload), whose entry the browser kept.
 */
export function underneathOf(state: unknown): UnderneathAddress | null {
  if (fieldOf(state, "load") !== PAGE_LOAD) return null;
  const under = fieldOf(state, "underneath");
  const pathname = fieldOf(under, "pathname");
  if (typeof pathname !== "string") return null;
  return { pathname, search: textOr(fieldOf(under, "search"), ""), hash: textOr(fieldOf(under, "hash"), "") };
}

/** The box a screen grew from, when its entry says one. */
export function placeOf(state: unknown): ScreenPlace | null {
  if (underneathOf(state) === null) return null;
  const from = fieldOf(state, "from");
  const [left, top, width, height] = ["left", "top", "width", "height"].map((key) => fieldOf(from, key));
  return typeof left === "number" && typeof top === "number" && typeof width === "number" && typeof height === "number"
    ? { left, top, width, height }
    : null;
}

/**
 * The state for a screen opened from `here`: over the room when `here` is the room or a screen
 * already over it (the same room stays underneath, one step deeper), or null when opened alone.
 */
export function screenStateFrom(here: UnderneathAddress & { state?: unknown }, from?: ScreenPlace): ScreenState | null {
  const already = underneathOf(here.state);
  if (already) return { underneath: already, load: PAGE_LOAD, from };
  if (here.pathname === ROOM_PATH)
    return { underneath: { pathname: here.pathname, search: here.search, hash: here.hash }, load: PAGE_LOAD, from };
  return null;
}
