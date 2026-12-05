import type { KeyboardEvent } from "react";
import { tabCycle } from "./tab-cycle.util";

/** Tab in a window: from its last stop back to its first (Shift, the other way), never out of it. */
export function keepTabInside(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab") return;
  const next = tabCycle(e.currentTarget, document.activeElement, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  next.focus();
}
