import type { TabSwitch } from "../types/tab-switch.types";

/**
 * Where a switch goes when a tab is chosen: straight to it when there's no motion; back in when the tab on screen
 * is chosen again before the swap; otherwise out, from wherever it is, keeping what's on screen until the swap.
 */
export function nextSwitch<K extends string>(now: TabSwitch<K>, chosen: K, moving: boolean): TabSwitch<K> {
  if (!moving) return { shown: chosen, phase: "idle" };
  if (chosen === now.shown) return now.phase === "idle" ? now : { shown: chosen, phase: "in" };
  return { shown: now.shown, phase: "out" };
}
