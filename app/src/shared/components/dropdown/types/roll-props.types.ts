import type { CSSProperties } from "react";

/** What a rolling panel carries: its grid's tracks and width, and the marks its stylesheet times the roll by. */
export interface RollProps {
  style: CSSProperties;
  "data-rolled": "out" | "up";
  "data-grow": "down" | "corner";
}
