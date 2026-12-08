import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { RESTING, RESTING_STEP } from "../constants/unfold.constants";
import type { Unfold } from "../types/unfold.types";
import { unfoldSteps } from "../utils/unfold-steps.util";

/**
 * A row opening into its card and folding back, one step after the other; the holder's height
 * glides from the old shape's to the new one's. Asked the other way mid-change, it goes on from the
 * shape on screen. Says when it's folded back into its row.
 */
export function useUnfold(open: boolean, holder: RefObject<HTMLElement | null>, onFolded: () => void): Unfold {
  const [asked, setAsked] = useState(open);
  const [run, setRun] = useState({ steps: RESTING, at: 0 });
  const from = useRef<number | null>(null);
  const step = run.steps[run.at] ?? RESTING_STEP;
  // React's "adjust state when a prop changes": once per new input, guarded by the one last seen.
  if (open !== asked) {
    setAsked(open);
    setRun({ steps: unfoldSteps(step.shown, open ? "card" : "row", !reducedMotion()), at: 0 });
  }

  // Each step lasts its time, then the next; blank notes the height on screen before the glide.
  useEffect(() => {
    if (step.phase === "idle") return;
    const timer = setTimeout(() => {
      if (step.phase === "blank") from.current = holder.current?.offsetHeight ?? null;
      setRun((r) => ({ ...r, at: r.at + 1 }));
    }, step.ms);
    return () => clearTimeout(timer);
  }, [step, holder]);

  // The glide: from the old height to the new shape's; let go once it's appearing.
  useLayoutEffect(() => {
    const el = holder.current;
    if (!el) return;
    if (step.phase !== "glide") return void el.style.removeProperty("height");
    const inner = el.firstElementChild;
    el.style.setProperty("height", `${from.current ?? el.offsetHeight}px`);
    void el.offsetHeight;
    el.style.setProperty("height", `${inner instanceof HTMLElement ? inner.offsetHeight : 0}px`);
  }, [step, holder]);

  // Folded back into the row: said once per fold, when it ends, whatever the caller passes each render.
  const said = useRef(onFolded);
  useLayoutEffect(() => {
    said.current = onFolded;
  });
  const folded = step.phase === "idle" && step.shown === "row" && run.steps[0]?.shown === "card";
  useEffect(() => {
    if (folded) said.current();
  }, [folded, run.steps]);

  return { shown: step.shown, phase: step.phase };
}
