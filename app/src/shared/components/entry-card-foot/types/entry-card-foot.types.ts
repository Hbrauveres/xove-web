/** The card's last line: a question, and the way to act on it (a page, or a button). */
export type EntryCardFootProps = {
  question: string;
  action: { label: string; to: string } | { label: string; onClick: () => void };
  /** Centred, under a centred card (Is this you?). */
  centred?: boolean;
};
