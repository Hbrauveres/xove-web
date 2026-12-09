import { THUMB_CLEAR_BOX, THUMB_CLEAR_PAGE } from "../constants/scroll-thumb.constants";

/** How far the bar stays from the top and bottom (px): the window's or a box's, grown with the room's scale. */
export function thumbClear(page: boolean, scale = 1): number {
  return (page ? THUMB_CLEAR_PAGE : THUMB_CLEAR_BOX) * scale;
}
