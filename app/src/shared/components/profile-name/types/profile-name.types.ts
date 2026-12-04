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
  /** The name opens the full profile (the popup's): a button, underlined subtly when pointed at. */
  onOpen?: (() => void) | undefined;
  /** What the name's button says: "Open Marina's profile". */
  openLabel?: string | undefined;
  /** What follows the name on its line. */
  children?: ReactNode;
}
