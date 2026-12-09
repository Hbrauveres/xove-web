import type { ReactNode } from "react";
import type { BannerColours, BannerShows } from "@services/xove-api-service";

interface BannerBase {
  /**
   * card: the popup's, fading under the name; page: a preview with rounded corners; screen: a screen's, behind
   * its top (over the room or alone), fading out just under its words; fill: filling its place, which shapes it
   * (Is this you?'s top and its glow).
   */
  size: "card" | "page" | "screen" | "fill";
  /** What sits on it (the edit buttons). */
  children?: ReactNode;
}

/** A person's banner: their picture, their colours, or the colours drawn from their code. */
interface PersonBanner extends BannerBase {
  /** The kept picture's address, or null. */
  banner: string | null;
  /** The saved colours, or none (then the ones drawn from the person's code). */
  colours?: BannerColours | null | undefined;
  /** What shows: the picture or the colours; left out, the picture if there's one. */
  shows?: BannerShows | null | undefined;
  /** Whose: picks the drawn banner. */
  code: string;
  hue: number;
  ground?: never;
}

/** A screen with no person (Admin): its own ground, a token, fading as a person's does. */
interface GroundBanner extends BannerBase {
  ground: string;
  banner?: never;
  colours?: never;
  shows?: never;
  code?: never;
  hue?: never;
}

export type ProfileBannerProps = PersonBanner | GroundBanner;
