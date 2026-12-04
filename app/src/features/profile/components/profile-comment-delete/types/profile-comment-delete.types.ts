export interface ProfileCommentDeleteProps {
  /** How many replies go with it. */
  replies: number;
  onConfirm: () => void;
  onCancel: () => void;
}
