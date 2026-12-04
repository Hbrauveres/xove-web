import type { ActivityEvent, Friend } from "../../../../types/room-view.types";

/** The bell's notices of comments on my profile, and who left them, so the bell can name them. */
export interface CommentNotices {
  events: ActivityEvent[];
  authors: Friend[];
}
