export interface PersonNameProps {
  /** The person's whole name. */
  name: string;
  /**
   * Its own tooltip when cut (the default); `false` where the name sits inside a control (a row, a
   * name button, a tile), which then carries the tooltip, so the keyboard shows it too.
   */
  tip?: boolean | undefined;
  className?: string | undefined;
}
