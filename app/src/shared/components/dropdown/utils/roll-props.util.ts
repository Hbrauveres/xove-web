import { rem } from "@shared/utils/rem.util";
import type { RollProps } from "../types/roll-props.types";

/**
 * How a panel rolls: by its grid's row (its height), and, grown from its corner, by its column too (its
 * width); `1fr` rolled out, `0fr` rolled up; and the marks its stylesheet times the roll by.
 */
export function rollProps(grow: "down" | "corner", rolledOut: boolean, width: number | undefined): RollProps {
  const track = rolledOut ? "1fr" : "0fr";
  const tracks =
    grow === "corner" ? { gridTemplateRows: track, gridTemplateColumns: track } : { gridTemplateRows: track };
  return {
    style: { ...tracks, width: width === undefined ? undefined : rem(width) },
    "data-rolled": rolledOut ? "out" : "up",
    "data-grow": grow,
  };
}
