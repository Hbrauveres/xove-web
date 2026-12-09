import { POPUP_EDGE, POPUP_GAP } from "../constants/popup-place.constants";
import type { PopupPlaceInput } from "../types/popup-place.types";

const within = (value: number, size: number, room: number, edge: number) =>
  Math.max(edge, Math.min(value, room - size - edge));

/**
 * Where the popup goes, kept inside the window: under a name, or over it when below has no room;
 * over the stage's info row, or under it when above has no room. Under or over, its left edge lines
 * up with what it's for. Its gaps are at 1×, grown by the room's `scale` (ADR-0132).
 */
export function popupPlace({ anchor, side, width, height, window, scale = 1 }: PopupPlaceInput) {
  const edge = POPUP_EDGE * scale;
  const below = anchor.bottom + POPUP_GAP * scale;
  const above = anchor.top - POPUP_GAP * scale - height;
  const fitsBelow = below + height + edge <= window.height;
  const fitsAbove = above >= edge;
  const y = side === "above" ? (fitsAbove ? above : below) : fitsBelow ? below : above;
  return { left: within(anchor.left, width, window.width, edge), top: within(y, height, window.height, edge) };
}
