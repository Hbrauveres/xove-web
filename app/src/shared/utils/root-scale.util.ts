/** The px a rem is at 1× (ADR-0132). */
const PX_PER_REM = 16;

/**
 * The room's scale now (ADR-0132): the root's font size against its 16 px at 1×. For math that
 * sets a design size, in px at 1×, against a measured one; 1 where the page has no size to read.
 */
export function rootScale(page: Document = document): number {
  const px = Number.parseFloat(getComputedStyle(page.documentElement).fontSize);
  return px > 0 ? px / PX_PER_REM : 1;
}
