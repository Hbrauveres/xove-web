import { DRAWER_STEP_MS, FOLDING, OPENING } from "../constants/drawer-steps.constants";
import type { DrawerStep, TimedDrawerStep } from "../../../../types/drawer-step.types";

/**
 * The steps from where the drawer is to open or folded. Turned back midway, it goes back from where it
 * is: rolling up, asked open, it unrolls again from there. Without motion, the same steps, each at once.
 */
export function drawerSteps(from: DrawerStep, open: boolean, moving: boolean): TimedDrawerStep[] {
  const [ahead, back] = open ? [OPENING, FOLDING] : [FOLDING, OPENING];
  const going = ahead.indexOf(from);
  // Turned back: each list ends at rest, and the moves before it are each other's opposites backwards.
  const moves = ahead.length - 1;
  const turned = back.indexOf(from);
  const start = going >= 0 ? going : turned >= 0 ? moves - 1 - turned : 0;
  return ahead.slice(Math.max(0, start)).map((step) => ({ step, ms: moving ? DRAWER_STEP_MS[step] : 0 }));
}
