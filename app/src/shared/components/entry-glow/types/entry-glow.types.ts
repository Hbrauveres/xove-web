import type { ReactNode } from "react";

export interface EntryGlowProps {
  /** What glows: the banner as it shows. */
  children?: ReactNode;
  /** A CSS paint to glow instead (a banner's draft while it's edited). */
  paint?: string | null | undefined;
}
