import type { ProfileComment as Comment } from "@services/xove-api-service";

export interface ProfileCommentProps {
  comment: Comment;
  /** A reply: smaller, under its comment. */
  reply?: boolean | undefined;
  /** Opens the box to answer it; none when comments are off. */
  onReply?: (() => void) | undefined;
  /** Asks to delete it; shown only when I may. */
  onDelete: () => void;
}
