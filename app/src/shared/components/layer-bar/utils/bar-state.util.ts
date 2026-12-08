import type { LayerBarState } from "../types/layer-bar.types";

/** The page's name, by the app's rule its one first-level heading (a profile's name). */
export function pageName(scroller: HTMLElement): HTMLElement | null {
  return scroller.querySelector("h1");
}

/**
 * The bar's state from what's measured: slim once the box is scrolled at all; named once the name's bottom
 * has gone above the bar's bottom (only when the bar swaps to a name).
 */
export function barState(
  scrollTop: number,
  nameBottom: number | null,
  barBottom: number,
  swaps: boolean,
): LayerBarState {
  return { scrolled: scrollTop > 0, named: swaps && nameBottom !== null && nameBottom < barBottom };
}

/** Whether two states show the same, so nothing is redrawn for nothing. */
export function sameBarState(a: LayerBarState, b: LayerBarState): boolean {
  return a.scrolled === b.scrolled && a.named === b.named;
}
