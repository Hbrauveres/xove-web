import type { ReactNode } from "react";
import type { EntryLink } from "../../../types/entry-link.types";

export type EntryShellProps = {
  /**
   * landing: the header across the top, the page in a column under it; card: one card in the middle,
   * the footer under it.
   */
  layout: "landing" | "card";
  /** The header's links, at its right. */
  links: EntryLink[];
  /** The header's button (Join now), after the links. */
  join?: { label: string; to: string };
  children: ReactNode;
};
