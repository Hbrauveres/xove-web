import type { ReactNode } from "react";

export interface ProfileImageControlProps {
  /** What the button does, said to screen readers ("Change your picture"). */
  label: string;
  /** The window it opens (the picture's popup, the banner editor), given how to close it. */
  window: (close: () => void) => ReactNode;
}
