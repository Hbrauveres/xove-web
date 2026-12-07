export interface ProfileRemoveQuestionProps {
  /** The question: "Remove Steam?", "Remove your picture?". */
  question: string;
  /** A line under it, if there's more to say. */
  note?: string | undefined;
  onConfirm: () => void;
  onCancel: () => void;
}
