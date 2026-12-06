import type { PersonCode, ProfileComment } from "@services/xove-api-service";

/** Who is looking: whether the admin view is on, whether the profile is mine, and my code. */
export interface CommentViewer {
  adminView: boolean;
  mine: boolean;
  me: PersonCode | null;
}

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
