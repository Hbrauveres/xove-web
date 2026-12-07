/** A line with round ends, in the text's colour. */
export const ROUND_ENDS = { fill: "none", stroke: "currentColor", strokeLinecap: "round" } as const;
/** A line drawn round at its ends and corners, in the text's colour. */
export const LINE = { ...ROUND_ENDS, strokeLinejoin: "round" } as const;
/** The small icons' lines, on a 20 × 20 grid, set on each shape. */
export const SMALL = { ...LINE, strokeWidth: 1.8 } as const;
