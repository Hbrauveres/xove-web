/** How long a dropped row glides into its place before the order is set: `--duration-180`, the rows' glide. */
export const SETTLE_MS = 180;
/** A row's middle, as a share of its height: where a dragged row lands is where its middle is. */
export const ROW_MIDDLE = 0.5;
/** A row drawn where it is: not moved, held or put. */
export const STILL = { y: 0, held: false, settling: false, snap: false };
