import type { BannerColours, BannerShows } from "@services/xove-api-service";

/** What a person's banner is made of, as their profile gives it, and whose it is (for the generated one). */
export type BannerSource = {
  banner: string | null;
  colours?: BannerColours | null | undefined;
  shows?: BannerShows | null | undefined;
  code: string;
  hue: number;
};

/**
 * What a banner shows: a picture (or none), over a paint that's always there; and how much darker the fade under
 * the name gets over light colours (0 to 1; 0 for a picture).
 */
export type BannerLook = { image: string | null; paint: string; fade: number };
