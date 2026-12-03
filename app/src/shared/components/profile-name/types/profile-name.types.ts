import type { ReactNode } from "react";

export interface ProfileNameProps {
  name: string;
  /** Newest first. */
  previousNames: string[];
  /** Only for admins: the names their owner hid, shown marked. */
  hiddenNames?: string[] | undefined;
  /** Where: a page (its heading, h1) or the popup (h2). */
  place: "page" | "popup";
  /** On my own: each name has an ×, and there's "Remove all". */
  onRemove?: ((name: string) => void) | undefined;
  onRemoveAll?: (() => void) | undefined;
  /** What follows the name on its line (the actions). */
  children?: ReactNode;
}
