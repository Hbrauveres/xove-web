import { EDGE, GAP, SLIDER_ROOM } from "../constants/stage-preview-tray-row.constants";
import type { RowPlace } from "../types/stage-preview-tray-row.types";

/**
 * Where a row goes: as wide as its preview's picture, under it, or above it where the window has no
 * room under it for the row and a slider. `below` is chosen once, as it opens, then kept. Its gaps
 * are at 1×, grown by the room's `scale` (ADR-0132).
 */
export function placeRow(
  picture: DOMRect,
  rowHeight: number,
  viewHeight: number,
  below: boolean | null,
  scale = 1,
): RowPlace {
  const gap = GAP * scale;
  const under = below ?? picture.bottom + gap + (rowHeight + SLIDER_ROOM * scale) <= viewHeight - EDGE * scale;
  const box = { below: under, left: picture.left, width: picture.width };
  return under ? { ...box, top: picture.bottom + gap } : { ...box, bottom: viewHeight - picture.top + gap };
}
