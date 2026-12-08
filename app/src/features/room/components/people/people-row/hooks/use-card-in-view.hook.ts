import { useEffect, type RefObject } from "react";
import type { Shape, UnfoldPhase } from "../types/unfold.types";

/**
 * Once a card has unfolded (at rest, shown), the list scrolls just enough to show it whole: a card
 * opened near the list's foot isn't left half hidden. Folding scrolls nothing.
 */
export function useCardInView(holder: RefObject<HTMLElement | null>, shown: Shape, phase: UnfoldPhase) {
  useEffect(() => {
    if (shown === "card" && phase === "idle") holder.current?.scrollIntoView?.({ block: "nearest" });
  }, [holder, shown, phase]);
}
