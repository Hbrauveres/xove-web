import type { ProfileComment } from "@services/xove-api-service";

export interface ProfileCommentThreadProps {
  /** The first comment, with its replies. */
  comment: ProfileComment;
  /** The reply box is open under it. */
  replying: boolean;
  onReply: () => void;
  onDelete: (comment: ProfileComment) => void;
  /** Sends a reply: null when it worked, or why it didn't. */
  onSendReply: (text: string) => Promise<string | null>;
  onCloseReply: () => void;
}
