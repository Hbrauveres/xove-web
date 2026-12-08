import { THUMB_HIDDEN, THUMB_MIN } from "../constants/scroll-thumb.constants";
import type { ScrollBox, Thumb } from "../types/scroll-thumb.types";

/** The bar for a box: as long as the share that shows, placed as far down as the box is scrolled, clear of its ends. */
export function thumbOf(box: ScrollBox, clear: number): Thumb {
  const max = box.scroll - box.client;
  const track = box.client - clear - clear;
  if (max <= 0 || track <= 0) return THUMB_HIDDEN;
  const length = Math.min(track, Math.max(THUMB_MIN, (track * box.client) / box.scroll));
  const room = track - length;
  return { shown: true, length, offset: clear + (room * Math.min(Math.max(box.top, 0), max)) / max };
}

/** How far the box scrolls for each pixel the bar is dragged. */
export function scrollPerPixel(box: ScrollBox, clear: number): number {
  const thumb = thumbOf(box, clear);
  const room = box.client - clear - clear - thumb.length;
  return thumb.shown && room > 0 ? (box.scroll - box.client) / room : 0;
}

/** Whether two bars are drawn the same, so nothing is redrawn for nothing. */
export function sameThumb(a: Thumb, b: Thumb): boolean {
  return a.shown === b.shown && a.length === b.length && a.offset === b.offset;
}
