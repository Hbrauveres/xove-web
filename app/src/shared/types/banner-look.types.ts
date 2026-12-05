import type { BannerColours, BannerShows } from "@services/xove-api-service";

/** What a person's banner is made of, as their profile gives it, and whose it is (for the generated one). */
export type BannerSource = {
  banner: string | null;
  colours?: BannerColours | null | undefined;
  shows?: BannerShows | null | undefined;
  code: string;
  hue: number;
};

/** What a banner shows: a picture (or none), over a paint that's always there. */
export type BannerLook = { image: string | null; paint: string };
