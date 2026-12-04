import type { ReactNode } from "react";

export interface ProfileBannerProps {
  /** Its address, or null: then the one drawn from the person's colour and code. */
  banner: string | null;
  /** Whose: picks the drawn banner. */
  code: string;
  hue: number;
  /**
   * card: the popup's, fading under the name; page: edit mode's, with rounded corners; screen: the
   * profile screen's, behind its top, fading into the page; alone: the same, from the screen's top.
   */
  size: "card" | "page" | "screen" | "alone";
  /** What sits on it (the edit buttons). */
  children?: ReactNode;
}
