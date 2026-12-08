import type { ScrollMore } from "../types/people-list.types";

/** Which edges have more beyond them; a pixel's rounding at either end counts as the end. */
export function scrollMore({
  scrollTop,
  scrollHeight,
  clientHeight,
}: Pick<HTMLElement, "scrollTop" | "scrollHeight" | "clientHeight">): ScrollMore {
  const above = scrollTop > 1;
  const below = scrollTop + clientHeight < scrollHeight - 1;
  if (above && below) return "both";
  if (above) return "top";
  return below ? "bottom" : "none";
}
