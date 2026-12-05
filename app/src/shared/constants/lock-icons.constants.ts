import type { IconDrawing } from "../types/icon.types";

/** A line with round ends, 1.8 px wide on a 16 × 16 drawing, in the text's colour. */
const LINE = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.8" } as const;
const BODY = ["rect", { x: "3", y: "7", width: "10", height: "7", rx: "1.6", ...LINE }] as const;

/** The small lock buttons' padlocks: shut when a thing is kept, open when it's free to change. */
export const LOCK_ICONS = {
  /** Kept: a shut padlock. */
  lock: { viewBox: "0 0 16 16", parts: [BODY, ["path", { d: "M5.5 7V5a2.5 2.5 0 0 1 5 0v2", ...LINE }]] },
  /** Free to change: the padlock, open. */
  unlock: { viewBox: "0 0 16 16", parts: [BODY, ["path", { d: "M5.5 7V5a2.5 2.5 0 0 1 4.9-.7", ...LINE }]] },
} as const satisfies Record<string, IconDrawing>;
