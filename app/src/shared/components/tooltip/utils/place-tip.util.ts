import { ARROW_EDGE, EDGE, GAP, HALF } from "../constants/tooltip.constants";
import type { TipPlace, TipSide } from "../types/tooltip.types";

/**
 * Above its control, centred, within the window; below it where there's no room above. Beside: to
 * the right of its control, centred on it, or to its left where the window has no room (a list's
 * option, so it never covers what's above it). `arrow` is where its point sits along its edge, in px
 * from its left (above, below) or its top (beside): on the control's middle, off the rounded corners.
 */
export function placeTip(
  control: DOMRect,
  { width, height }: { width: number; height: number },
  windowWidth: number,
  { side = "above", gap = GAP }: { side?: TipSide | undefined; gap?: number | undefined } = {},
): TipPlace {
  // An edge too short for both corners' room: the middle.
  const along = (middle: number, start: number, size: number) =>
    size * HALF < ARROW_EDGE ? size * HALF : Math.min(Math.max(ARROW_EDGE, middle - start), size - ARROW_EDGE);
  if (side === "beside") {
    const right = control.right + gap;
    const fits = right + width <= windowWidth - EDGE;
    const top = control.top + control.height * HALF - height * HALF;
    return {
      left: fits ? right : Math.max(EDGE, control.left - gap - width),
      top,
      at: fits ? "right" : "left",
      arrow: along(control.top + control.height * HALF, top, height),
    };
  }
  const centred = control.left + control.width * HALF - width * HALF;
  const left = Math.min(Math.max(EDGE, centred), windowWidth - EDGE - width);
  const above = control.top - gap - height;
  return {
    left,
    top: above >= EDGE ? above : control.bottom + gap,
    at: above >= EDGE ? "above" : "below",
    arrow: along(control.left + control.width * HALF, left, width),
  };
}
