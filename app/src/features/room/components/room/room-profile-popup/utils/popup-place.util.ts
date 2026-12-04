import { POPUP_EDGE, POPUP_GAP } from "../constants/popup-place.constants";
import type { PopupPlaceInput } from "../types/popup-place.types";

const within = (value: number, size: number, room: number) =>
  Math.max(POPUP_EDGE, Math.min(value, room - size - POPUP_EDGE));

/**
 * Where the popup goes, kept inside the window: beside a row, to its left (to its right when the
 * left has no room); under a name, or over it when below has no room; over the stage's info row,
 * or under it when above has no room. Under or over, its left edge lines up with what it's for.
 */
export function popupPlace({ anchor, side, width, height, window }: PopupPlaceInput) {
  if (side === "beside") {
    const left = anchor.left - POPUP_GAP - width;
    const x = left >= POPUP_EDGE ? left : anchor.right + POPUP_GAP;
    return { left: within(x, width, window.width), top: within(anchor.top, height, window.height) };
  }
  const below = anchor.bottom + POPUP_GAP;
  const above = anchor.top - POPUP_GAP - height;
  const fitsBelow = below + height + POPUP_EDGE <= window.height;
  const fitsAbove = above >= POPUP_EDGE;
  const y = side === "above" ? (fitsAbove ? above : below) : fitsBelow ? below : above;
  return { left: within(anchor.left, width, window.width), top: within(y, height, window.height) };
}
