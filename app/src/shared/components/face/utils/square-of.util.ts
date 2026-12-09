import { rem } from "@shared/utils/rem.util";

/** A square of `size` px at 1×, in rem so it grows with the room; nothing set without a size. */
export function squareOf(size: number | undefined): { width?: string; height?: string } {
  return size === undefined ? {} : { width: rem(size), height: rem(size) };
}
