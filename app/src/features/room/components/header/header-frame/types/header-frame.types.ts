import type { ReactNode } from "react";

export interface HeaderFrameProps {
  /** On a screen alone: it floats over the screen's top, with a fade behind its words. */
  alone?: boolean;
  /** The buttons at the right. */
  children: ReactNode;
}
