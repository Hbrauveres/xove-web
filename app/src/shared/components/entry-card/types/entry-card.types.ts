import type { ReactNode } from "react";

export type EntryCardProps = {
  /** What screen readers call the card. */
  label: string;
  /** Drawn above the rest, from the card's top edge (Is this you?'s banner). */
  top?: ReactNode;
  /** Drawn behind the card (Is this you?'s glow). */
  behind?: ReactNode;
  children: ReactNode;
};
