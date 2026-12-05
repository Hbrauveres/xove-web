import type { IconDrawing } from "../types/icon.types";

/** A line with round ends, 1.8 px wide on a 16 × 16 drawing, in the text's colour. */
const LINE = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.8" } as const;
/** The dice's outline, 1.6 px wide on a 32 × 32 drawing. */
const DICE = { fill: "none", stroke: "currentColor", strokeWidth: "1.6" } as const;
const BODY = ["rect", { x: "3", y: "7", width: "10", height: "7", rx: "1.6", ...LINE }] as const;

/** The banner editor's icons: the small lock buttons' padlocks (shut when kept, open when free) and the dice. */
export const EDITOR_ICONS = {
  /** Kept: a shut padlock. */
  lock: { viewBox: "0 0 16 16", parts: [BODY, ["path", { d: "M5.5 7V5a2.5 2.5 0 0 1 5 0v2", ...LINE }]] },
  /** Free to change: the padlock, open. */
  unlock: { viewBox: "0 0 16 16", parts: [BODY, ["path", { d: "M5.5 7V5a2.5 2.5 0 0 1 4.9-.7", ...LINE }]] },
  /** A roll of the dice: two dice, tilted. */
  dice: {
    viewBox: "0 0 32 32",
    parts: [
      ["rect", { x: "3", y: "9", width: "14", height: "14", rx: "3", transform: "rotate(-12 10 16)", ...DICE }],
      ["rect", { x: "15", y: "7", width: "14", height: "14", rx: "3", transform: "rotate(10 22 14)", ...DICE }],
      ["circle", { cx: "7.5", cy: "14", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "12", cy: "18.5", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "19.5", cy: "11", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "25", cy: "15", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "22.2", cy: "13", r: "1.2", fill: "currentColor" }],
    ],
  },
} as const satisfies Record<string, IconDrawing>;
