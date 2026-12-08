import type { Thumb } from "../types/scroll-thumb.types";

/** How far the bar stays from a box's top and bottom: a layer's rounded corner (--radius-4, 16 px). */
export const THUMB_CLEAR_BOX = 16;

/** How far it stays from the window's top and bottom, the same as from its side (3 px). */
export const THUMB_CLEAR_PAGE = 3;

/** The shortest the bar gets, so it's always easy to grab, however long the page. */
export const THUMB_MIN = 32;

/** No bar: everything fits. */
export const THUMB_HIDDEN: Thumb = { shown: false, length: 0, offset: 0 };
