import { LINE_PIXELS, WHEEL_RATE } from "../constants/crop.constants";

/** How the wheel moved: by pixels (a trackpad, most mice) or by lines (some mice). */
type WheelMove = { deltaY: number; deltaMode: number };

const BY_LINES = 1;

/** The zoom after a turn of the wheel, in proportion to how far it scrolled: up zooms in, down out. */
export function wheelZoom(zoom: number, { deltaY, deltaMode }: WheelMove): number {
  const pixels = deltaMode === BY_LINES ? deltaY * LINE_PIXELS : deltaY;
  return zoom * Math.exp(-pixels * WHEEL_RATE);
}
