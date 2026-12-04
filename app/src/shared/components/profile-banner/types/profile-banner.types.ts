import type { ReactNode } from "react";

export interface ProfileBannerProps {
  /** Its address, or null: then the person's hue, darker. */
  banner: string | null;
  hue: number;
  /** card: the popup's; page: a profile page's, with rounded corners. */
  size: "card" | "page";
  /** What sits on it (the edit buttons). */
  children?: ReactNode;
}
