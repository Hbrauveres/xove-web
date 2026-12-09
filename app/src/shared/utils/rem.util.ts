/** The px a rem is at 1× (the room's 1080p size; ADR-0132). */
const PX_PER_REM = 16;

/**
 * A design size, given in px at 1×, written in rem, so it grows and shrinks with the room's scale
 * (ADR-0132): a face's or an icon's size, a width the code sets.
 */
export function rem(px: number): string {
  return `${px / PX_PER_REM}rem`;
}
