/**
 * How far to move a panel sideways so it stays inside the window, `margin` from its edges: nothing when
 * it fits where it is; a panel wider than the window keeps its left edge in.
 */
export function keptInside(left: number, right: number, windowWidth: number, margin: number): number {
  if (left < margin) return margin - left;
  if (right > windowWidth - margin) return Math.max(windowWidth - margin - right, margin - left);
  return 0;
}
