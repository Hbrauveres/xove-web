import type { ProfileComment } from "@services/xove-api-service";
import type { CommentViewer } from "../types/profile-comments.types";

/**
 * A comment and its replies as this viewer sees them. The API lets an admin delete any comment; with the
 * admin view off, its delete shows only where a member would have one: on my own comment, or any on my
 * own profile.
 */
export function commentAsSeen(comment: ProfileComment, viewer: CommentViewer): ProfileComment {
  const asMember = viewer.mine || comment.author === viewer.me;
  return {
    ...comment,
    canDelete: comment.canDelete && (viewer.adminView || asMember),
    replies: comment.replies.map((reply) => commentAsSeen(reply, viewer)),
  };
}
