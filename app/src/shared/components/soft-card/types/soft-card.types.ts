import type { ReactNode } from "react";

export interface SoftCardProps {
  /** Its title, which names it. */
  title: string;
  /** Beside the title: a plain count, a switch. */
  aside?: ReactNode;
  /** At the end of the title's line: its act (Leave a comment). */
  action?: ReactNode;
  children: ReactNode;
}
