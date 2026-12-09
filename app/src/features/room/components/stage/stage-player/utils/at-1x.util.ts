/** A measured width (px) brought back to the room at 1×, where the row's sizes are given; unknown stays unknown. */
export function at1x(px: number | null, scale: number): number | null {
  return px === null ? null : px / scale;
}
