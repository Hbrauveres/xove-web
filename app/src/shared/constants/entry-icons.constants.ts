import type { IconDrawing } from "../types/icon.types";
import { LINE } from "./icon-lines.constants";

/** The pages before the room's icons: a 24 × 24 grid, round lines, as their design draws them. */
export const ENTRY_ICONS = {
  /** Invite only: an envelope. */
  mail: {
    viewBox: "0 0 24 24",
    svg: { ...LINE, strokeWidth: 1.8 },
    parts: [
      ["rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }],
      ["path", { d: "M3 7l9 6 9-6" }],
    ],
  },
  /** Join now: an arrow to the right. */
  "arrow-right": {
    viewBox: "0 0 24 24",
    svg: { ...LINE, strokeWidth: 2 },
    parts: [["path", { d: "M5 12h14M13 6l6 6-6 6" }]],
  },
} as const satisfies Record<string, IconDrawing>;
