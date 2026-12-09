import { ARROW_EDGE, EDGE, GAP, HALF } from "../constants/tooltip.constants";
import type { TipOptions, TipPlace } from "../types/tooltip.types";

/**
 * Above its control, centred, within the window; below it where there's no room above. Beside: to
 * the right of its control, centred on it, or to its left where the window has no room (a list's
 * option, so it never covers what's above it). `arrow` is where its point sits along its edge, in px
 * from its left (above, below) or its top (beside): on the control's middle, off the rounded corners.
 * Its gaps are at 1×, grown by the room's `scale` (ADR-0132).
 */
export function placeTip(
  control: DOMRect,
  { width, height }: { width: number; height: number },
  windowWidth: number,
  { side = "above", gap: gapAt1x = GAP, scale = 1 }: TipOptions = {},
): TipPlace {
  const gap = gapAt1x * scale;
  const edge = EDGE * scale;
  const arrowEdge = ARROW_EDGE * scale;
  // An edge too short for both corners' room: the middle.
  const along = (middle: number, start: number, size: number) =>
    size * HALF < arrowEdge ? size * HALF : Math.min(Math.max(arrowEdge, middle - start), size - arrowEdge);
  if (side === "beside") {
    const right = control.right + gap;
    const fits = right + width <= windowWidth - edge;
    const top = control.top + control.height * HALF - height * HALF;
    return {
      left: fits ? right : Math.max(edge, control.left - gap - width),
      top,
      at: fits ? "right" : "left",
      arrow: along(control.top + control.height * HALF, top, height),
    };
  }
  const centred = control.left + control.width * HALF - width * HALF;
  const left = Math.min(Math.max(edge, centred), windowWidth - edge - width);
  const above = control.top - gap - height;
  return {
    left,
    top: above >= edge ? above : control.bottom + gap,
    at: above >= edge ? "above" : "below",
    arrow: along(control.left + control.width * HALF, left, width),
  };
}
