import type { ReactNode } from "react";

export interface ProfileBannerProps {
  /** Its address, or null: then the one drawn from the person's colour and code. */
  banner: string | null;
  /** Whose: picks the drawn banner. */
  code: string;
  hue: number;
  /**
   * card: the popup's, fading under the name; page: edit mode's, with rounded corners; screen: the
   * profile screen's, behind its top (over the room or alone), fading out just under its words.
   */
  size: "card" | "page" | "screen";
  /** What sits on it (the edit buttons). */
  children?: ReactNode;
}
