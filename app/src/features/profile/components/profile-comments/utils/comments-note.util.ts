import type { CommentsState } from "../types/profile-comments.types";

/**
 * The quiet line the card shows instead of comments, or null when there are some (or the box is
 * open to write the first one): loading, unreachable, off (said fully to the owner), or none yet.
 */
export function commentsNote(state: CommentsState, mine: boolean, writing: boolean): string | null {
  if (state.status === "loading") return "Loading…";
  if (state.status === "failed") return state.message;
  if (!state.comments.on)
    return mine
      ? "Comments are off: no one sees them, you included. Turn them on and they're back."
      : "Comments are off.";
  return state.comments.count === 0 && !writing ? "No comments yet." : null;
}
