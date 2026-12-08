import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface PanelProps extends HTMLAttributes<HTMLElement> {
  /**
   * A page's region, a column beside the page's main content (aside), a status that speaks its
   * changes (output), a panel beside the page that keeps it usable (the browser's own non-modal
   * dialog, open), or a plain box.
   */
  as?: "div" | "section" | "aside" | "output" | "dialog" | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
  /** The dialog's own element, for a holder that places it or moves the focus into it. */
  dialogRef?: Ref<HTMLDialogElement> | undefined;
  children: ReactNode;
}
