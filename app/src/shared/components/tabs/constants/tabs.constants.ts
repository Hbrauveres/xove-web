/** The arrow keys' steps along the tabs. */
export const TAB_STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

/** A tab's icon, and the toast's when it says why one can't be used. */
export const ICON_SIZE = 20;

/** A switch between panels of their own height, in ms: the old fades out, the height glides, the new fades in. */
export const TAB_SWITCH = { out: 120, glide: 220, in: 160 } as const;
