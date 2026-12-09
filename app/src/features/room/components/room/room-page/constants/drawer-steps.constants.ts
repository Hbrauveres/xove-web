import type { DrawerStep, TimedDrawerStep } from "../../../../types/drawer-step.types";

/** How long each of the drawer's steps lasts, in ms: the stage's slide, the unroll, the fades. */
export const DRAWER_STEP_MS: Record<DrawerStep, number> = {
  slide: 220,
  unroll: 260,
  appear: 120,
  open: 0,
  fade: 100,
  rollUp: 150,
  return: 220,
  folded: 0,
};

/** Folded, before it has ever opened. */
export const DRAWER_AT_REST: TimedDrawerStep = { step: "folded", ms: 0 };

/** The steps opening, and folding, in order; each one's opposite sits at the same place backwards. */
export const OPENING: readonly DrawerStep[] = ["slide", "unroll", "appear", "open"];
export const FOLDING: readonly DrawerStep[] = ["fade", "rollUp", "return", "folded"];
