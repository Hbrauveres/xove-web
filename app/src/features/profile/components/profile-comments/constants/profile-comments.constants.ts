import type { CommentsState } from "../types/profile-comments.types";

/** Said when the comments can't be read or changed and the API gave no reason. */
export const COMMENTS_UNREACHABLE = "Couldn't reach the comments. Try again.";

/** The comments while they're read: one value, so it stays the same from one render to the next. */
export const COMMENTS_LOADING: CommentsState = { status: "loading" };
