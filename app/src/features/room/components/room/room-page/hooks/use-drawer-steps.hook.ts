import { useEffect, useState } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { DRAWER_AT_REST } from "../constants/drawer-steps.constants";
import type { DrawerStep } from "../../../../types/drawer-step.types";
import { drawerSteps } from "../utils/drawer-steps.util";

/** The people drawer's step, one after the other as it opens or folds (`drawerSteps`). */
export function useDrawerSteps(open: boolean): DrawerStep {
  const [asked, setAsked] = useState(open);
  const [run, setRun] = useState({ steps: [DRAWER_AT_REST], at: 0 });
  const now = run.steps[run.at] ?? DRAWER_AT_REST;
  // React's "adjust state when a prop changes": once per new input, guarded by the one last seen.
  if (open !== asked) {
    setAsked(open);
    setRun({ steps: drawerSteps(now.step, open, !reducedMotion()), at: 0 });
  }
  // Each step lasts its time, then the next; the last one stays.
  useEffect(() => {
    if (run.at >= run.steps.length - 1) return;
    const timer = window.setTimeout(() => setRun((r) => ({ ...r, at: r.at + 1 })), now.ms);
    return () => window.clearTimeout(timer);
  }, [run, now.ms]);
  return now.step;
}
