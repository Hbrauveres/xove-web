import type { HeldPlace } from "../types/toast.types";

/** Inside the held box's edges, with the toast's own margins; nothing without a box. */
export function heldEdges(place: HeldPlace | null) {
  if (!place) return undefined;
  return {
    top: `calc(${place.top}px + var(--space-3))`,
    left: `calc(${place.left}px + var(--space-4))`,
    right: `calc(${place.right}px + var(--space-4))`,
  };
}
