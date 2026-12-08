/** The mark as the landing page's design draws it beside "only on": its corners, the top right one red. */
export const MARK_VIEW_BOX = "0 0 139 146";
export const MARK_STROKE = 10;
export const MARK_CORNERS = [
  { points: "31,5 5,5 5,31", red: false },
  { points: "31,141 5,141 5,115", red: false },
  { points: "108,141 134,141 134,115", red: false },
  { points: "108,5 134,5 134,31", red: true },
] as const;
/** The record button: the ring, and the red dot in it. */
export const MARK_RING = { cx: 70, cy: 73, r: 45 } as const;
export const MARK_DOT = { cx: 70, cy: 73, r: 29.4 } as const;
