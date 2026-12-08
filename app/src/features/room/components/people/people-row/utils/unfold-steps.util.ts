import { UNFOLD } from "../constants/unfold.constants";
import type { Shape, UnfoldStep } from "../types/unfold.types";

/**
 * The steps from the shape on screen to the one asked for: out, blank, the glide (the new shape's
 * blank, at its height), in, then still. Asked back to the shape on screen, it only appears again.
 * Without motion, the same steps in the same order, each at once.
 */
export function unfoldSteps(from: Shape, to: Shape, moving: boolean): UnfoldStep[] {
  const at = (ms: number) => (moving ? ms : 0);
  const appear = at(to === "card" ? UNFOLD.inCard : UNFOLD.inRow);
  if (from === to)
    return [
      { phase: "in", shown: to, ms: appear },
      { phase: "idle", shown: to, ms: 0 },
    ];
  return [
    { phase: "out", shown: from, ms: at(UNFOLD.out) },
    { phase: "blank", shown: from, ms: at(UNFOLD.blank) },
    { phase: "glide", shown: to, ms: at(to === "card" ? UNFOLD.grow : UNFOLD.shrink) },
    { phase: "in", shown: to, ms: appear },
    { phase: "idle", shown: to, ms: 0 },
  ];
}
