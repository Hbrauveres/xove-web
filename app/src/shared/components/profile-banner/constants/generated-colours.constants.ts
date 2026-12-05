import type { BannerColour } from "@services/xove-api-service";
import { COLOURS } from "@shared/constants/banner-palette.constants";

/** A generated banner: two or three colours, three more often; the blank it rolls from (nothing is kept). */
export const GENERATED = {
  oddsThree: 0.6,
  fewest: 2,
  blank: Array.from({ length: COLOURS }, (): BannerColour => ({ colour: "#000000", strength: 0, x: 0, y: 0 })),
} as const;
