import type { BannerColour } from "@services/xove-api-service";

/** A generated banner: the odds of three colours rather than two; the blank it rolls from (nothing is kept). */
export const GENERATED = {
  oddsThree: 0.6,
  blank: [0, 1, 2].map((): BannerColour => ({ colour: "#000000", strength: 0, x: 0, y: 0 })),
} as const;
