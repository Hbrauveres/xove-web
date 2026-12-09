import { PX_PER_REM } from "@shared/constants/rem.constants";

/**
 * The room's scale now: the root's font size against its 16 px at 1×. For math that
 * sets a design size, in px at 1×, against a measured one; 1 where the page has no size to read.
 */
export function rootScale(page: Document = document): number {
  const px = Number.parseFloat(getComputedStyle(page.documentElement).fontSize);
  return px > 0 ? px / PX_PER_REM : 1;
}
