import type { ReactNode } from "react";

export interface PeopleHeadingProps {
  /** The section's name. */
  children: ReactNode;
  /** How many it holds, in a chip after the name. */
  count?: number | undefined;
}
