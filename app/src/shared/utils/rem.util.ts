import { PX_PER_REM } from "@shared/constants/rem.constants";

/**
 * A design size, given in px at 1×, written in rem, so it grows and shrinks with the room's scale:
 * a face's or an icon's size, a width the code sets.
 */
export function rem(px: number): string {
  return `${px / PX_PER_REM}rem`;
}
