import type { ReactNode } from "react";

export interface ScreenLayerProps {
  /** The screen's name, which names the layer: the person's name, or "Admin". */
  title: string;
  /** What the bar shows instead, until the page's name scrolls under it: a profile's "User profile". */
  barTitle?: string | undefined;
  children: ReactNode;
}
