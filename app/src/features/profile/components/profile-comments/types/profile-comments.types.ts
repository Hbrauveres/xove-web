import type { PersonCode, ProfileComments } from "@services/xove-api-service";

export interface ProfileCommentsProps {
  /** Whose profile. */
  code: PersonCode;
  /** Their name: the box's hint. */
  ownerName: string;
  /** My own: the switch that turns them off and on. */
  mine: boolean;
}

/** The comments as the card holds them. */
export type CommentsState =
  { status: "loading" } | { status: "failed"; message: string } | { status: "ready"; comments: ProfileComments };

/** What the hook last heard, and for whose profile: another profile's answer reads as loading. */
export type HeardComments = CommentsState & { code: PersonCode };

/** One of the comments' acts on the API, answering the comments as they are after it. */
export type CommentsCall = () => Promise<ProfileComments>;

export interface CommentBoxesProps {
  /** Adds a comment, or a reply to one; answers null when it worked, or why it didn't. */
  add: (text: string, replyTo?: string) => Promise<string | null>;
}

/** Who is looking: whether the admin view is on, whether the profile is mine, and my code. */
export interface CommentViewer {
  adminView: boolean;
  mine: boolean;
  me: PersonCode | null;
}
