import type { ReactNode } from "react";

export interface ModalProps {
  /** Its heading, which names it. */
  title: string;
  children: ReactNode;
  /** The buttons at its foot, at the right. */
  actions: ReactNode;
  /** Escape: the browser's cancel; the holder decides what's left open. */
  onCancel: () => void;
  /** The id of the text that describes it, said with its name. */
  describedBy?: string | undefined;
  /** The browser closed it (a second Escape) while it's still wanted: it opens again. */
  keepOpen?: boolean | undefined;
  /** sm: a short question (the seat offer); md: a small form (the profile's). */
  size?: "sm" | "md" | undefined;
}
