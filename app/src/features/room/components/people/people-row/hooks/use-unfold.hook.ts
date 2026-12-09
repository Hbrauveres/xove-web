import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { RESTING, RESTING_STEP } from "../constants/unfold.constants";
import type { Unfold } from "../types/unfold.types";
import { unfoldSteps } from "../utils/unfold-steps.util";

/**
 * A row opening into its card and folding back, one step after the other; the holder's height
 * glides from the old shape's to the new one's. Opening, it waits blank until the card is `ready` (its whole
 * profile there), so the glide goes once to the card's real height. Asked the other way mid-change, it goes
 * on from the shape on screen. Says when it's folded back into its row.
 */
export function useUnfold(
  open: boolean,
  holder: RefObject<HTMLElement | null>,
  onFolded: () => void,
  ready: boolean,
): Unfold {
  const [asked, setAsked] = useState(open);
  // `fold`: this run was asked to fold, so it says so when it ends as a row (even from a row still waiting).
  const [run, setRun] = useState({ steps: RESTING, at: 0, fold: false });
  const from = useRef<number | null>(null);
  // When the step on screen began: a wait that's ready late goes on at once, one that's ready early after its time.
  const begun = useRef({ run, at: 0 });
  const step = run.steps[run.at] ?? RESTING_STEP;
  // React's "adjust state when a prop changes": once per new input, guarded by the one last seen.
  if (open !== asked) {
    setAsked(open);
    setRun({ steps: unfoldSteps(step.shown, open ? "card" : "row", !reducedMotion()), at: 0, fold: !open });
  }

  // Each step lasts its time, noting the height on screen before a glide; a wait, until the card is ready too.
  useEffect(() => {
    if (begun.current.run !== run) begun.current = { run, at: Date.now() };
    if (step.phase === "idle" || (step.phase === "wait" && !ready)) return;
    const left = Math.max(0, begun.current.at + step.ms - Date.now());
    const timer = setTimeout(() => {
      if (run.steps[run.at + 1]?.phase === "glide") from.current = holder.current?.offsetHeight ?? null;
      // Only the run it was set for: asked the other way meanwhile, the new run stands.
      setRun((r) => (r === run ? { ...r, at: r.at + 1 } : r));
    }, left);
    return () => clearTimeout(timer);
  }, [step, run, ready, holder]);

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
  const folded = step.phase === "idle" && step.shown === "row" && run.fold;
  useEffect(() => {
    if (folded) said.current();
  }, [folded, run.steps]);

  return { shown: step.shown, phase: step.phase };
}
