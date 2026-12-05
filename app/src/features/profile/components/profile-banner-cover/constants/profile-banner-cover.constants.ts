/** The cover's edges, in percent: a dot never leaves it. */
export const EDGE = 100;

/** An arrow key moves a dot this far, in percent; with Shift, this far. */
export const DOT_STEP = { small: 1, large: 10 } as const;

/** The arrow keys' directions. */
export const ARROWS: Readonly<Record<string, { x: number; y: number }>> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** What the cover says to screen readers about a dot and its lock. */
export const COVER_COPY = {
  dot: (n: number) => `Colour ${n}'s place`,
  lock: (n: number) => `Keep colour ${n}'s place`,
} as const;
