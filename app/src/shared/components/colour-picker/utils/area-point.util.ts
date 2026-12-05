import type { AreaPoint } from "../types/colour-picker.types";

type Box = { left: number; top: number; width: number; height: number };
const unit = (n: number) => Math.min(1, Math.max(0, n));

/** Where a pointer falls on an area, from 0 to 1 across and down, kept inside it. */
export function pointIn(box: Box, clientX: number, clientY: number): AreaPoint {
  return { x: unit((clientX - box.left) / (box.width || 1)), y: unit((clientY - box.top) / (box.height || 1)) };
}
