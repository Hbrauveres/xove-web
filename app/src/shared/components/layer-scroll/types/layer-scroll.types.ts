import type { ReactNode } from "react";

export interface LayerScrollProps {
  /** The bar's heading id, which names the layer. */
  headingId: string;
  /** The screen's own name. */
  title: string;
  /** What the bar shows instead, until the page's name scrolls under it ("User profile"). */
  barTitle?: string | undefined;
  onBack: () => void;
  children: ReactNode;
}
