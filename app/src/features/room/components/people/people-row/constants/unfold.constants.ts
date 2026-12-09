import type { UnfoldStep } from "../types/unfold.types";

/**
 * A row's change of shape, in ms: the content fades out; opening, the blank row waits at least a moment
 * (`blank`), and until the card's whole profile is there; the shape grows into the card (or shrinks back
 * into a row, a little quicker), the new content fades in.
 */
export const UNFOLD = { out: 100, blank: 80, grow: 220, shrink: 180, inCard: 120, inRow: 100 } as const;

/** A row at rest, before any change of shape. */
export const RESTING_STEP: UnfoldStep = { phase: "idle", shown: "row", ms: 0 };
export const RESTING: UnfoldStep[] = [RESTING_STEP];
