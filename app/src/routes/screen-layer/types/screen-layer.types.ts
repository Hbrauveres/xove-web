import type { ReactNode } from "react";

export interface ScreenLayerProps {
  /** The screen's name, in the layer's bar: the person's name, or "Admin". */
  title: string;
  children: ReactNode;
}
