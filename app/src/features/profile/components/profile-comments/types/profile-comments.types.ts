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
