import type { KeyboardEvent } from "react";
import { tabCycle } from "./tab-cycle.util";

/** Tab in a window: from its last stop back to its first (Shift, the other way), never out of it. */
export function keepTabInside(e: KeyboardEvent<HTMLElement>) {
  // A window inside this one already took it.
  if (e.key !== "Tab" || e.defaultPrevented) return;
  const next = tabCycle(e.currentTarget, document.activeElement, e.shiftKey);
  if (!next) return;
  e.preventDefault();
  next.focus();
}
