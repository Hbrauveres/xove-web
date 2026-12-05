import type { ReactNode } from "react";

interface BannerBase {
  /**
   * card: the popup's, fading under the name; page: the image popup's preview, with rounded corners; screen: a
   * screen's, behind its top (over the room or alone), fading out just under its words.
   */
  size: "card" | "page" | "screen";
  /** What sits on it (the edit buttons). */
  children?: ReactNode;
}

/** A person's banner: their image, or the one drawn from their colour and code. */
interface PersonBanner extends BannerBase {
  /** Its address, or null: then the one drawn from the person's colour and code. */
  banner: string | null;
  /** Whose: picks the drawn banner. */
  code: string;
  hue: number;
  ground?: never;
}

/** A screen with no person (Admin): its own ground, a token, fading as a person's does. */
interface GroundBanner extends BannerBase {
  ground: string;
  banner?: never;
  code?: never;
  hue?: never;
}

export type ProfileBannerProps = PersonBanner | GroundBanner;
