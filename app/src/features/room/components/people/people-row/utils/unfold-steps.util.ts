import { UNFOLD } from "../constants/unfold.constants";
import type { Shape, UnfoldStep } from "../types/unfold.types";

/**
 * The steps from the shape on screen to the one asked for. Opening: out, a wait (blank, at the row's
 * height, at least a moment and until the card is ready), the glide to the card's height, in, still.
 * Folding: out (the card's shape staying in its colour), the glide down to a row's height, in, still.
 * Asked back to the shape on screen, it only appears again. Without motion, the same steps, each at once.
 */
export function unfoldSteps(from: Shape, to: Shape, moving: boolean): UnfoldStep[] {
  const at = (ms: number) => (moving ? ms : 0);
  if (from === to)
    return [
      { phase: "in", shown: to, ms: at(to === "card" ? UNFOLD.inCard : UNFOLD.inRow) },
      { phase: "idle", shown: to, ms: 0 },
    ];
  if (to === "card")
    return [
      { phase: "out", shown: from, ms: at(UNFOLD.out) },
      { phase: "wait", shown: from, ms: at(UNFOLD.blank) },
      { phase: "glide", shown: to, ms: at(UNFOLD.grow) },
      { phase: "in", shown: to, ms: at(UNFOLD.inCard) },
      { phase: "idle", shown: to, ms: 0 },
    ];
  return [
    { phase: "out", shown: from, ms: at(UNFOLD.out) },
    { phase: "glide", shown: to, ms: at(UNFOLD.shrink) },
    { phase: "in", shown: to, ms: at(UNFOLD.inRow) },
    { phase: "idle", shown: to, ms: 0 },
  ];
}
