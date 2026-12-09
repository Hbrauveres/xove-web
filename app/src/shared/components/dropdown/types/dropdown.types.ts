import type { ReactNode, RefObject } from "react";

export interface DropdownProps {
  open: boolean;
  /** Closes it: told by a press outside, by Escape (which also returns focus to its button), or by another opening. */
  onClose: () => void;
  /** Its button's wrapper: a press there isn't "outside". */
  anchor: RefObject<HTMLElement | null>;
  /** Its name for screen readers. */
  label: string;
  /** "menu" for a list of actions (account), "dialog" for a panel of content (activity, people). */
  role?: "menu" | "dialog";
  /**
   * Under the end of its button (the right side), centred under it (`center`, a card's width), centred
   * keeping its own width and moved only as far as the window needs (`middle`), or from its start.
   */
  align?: "end" | "center" | "middle" | "start";
  /** Opens over its button instead of under it (a button near the window's bottom). */
  up?: boolean | undefined;
  className?: string | undefined;
  /** Its width, when not the usual 340 px. */
  width?: number;
  /**
   * How it opens: unrolled downward (`down`), or grown down and leftward from its top-right corner
   * (`corner`, with `align="end"`), its content fading in once it's open and out before it shrinks.
   */
  grow?: "down" | "corner";
  children: ReactNode;
}
