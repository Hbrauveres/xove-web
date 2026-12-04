import { KEY_STEP, KEY_STEP_BIG } from "../constants/crop.constants";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** How far an arrow key moves the image, in the frame's pixels; null for any other key. */
export function keyMove(key: string, big: boolean): { x: number; y: number } | null {
  const arrow = ARROWS[key];
  if (!arrow) return null;
  const step = big ? KEY_STEP_BIG : KEY_STEP;
  return { x: arrow[0] * step, y: arrow[1] * step };
}
