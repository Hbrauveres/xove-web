import type { PersonCode, Profile } from "@services/xove-api-service";

export interface RoomProfileInviteProps {
  /** Mine: whose profile it invites to set up. */
  code: PersonCode;
}

/** My profile when the invite is due, else null; and its two answers. */
export interface ProfileInvite {
  profile: Profile | null;
  /** Set up my profile: it opens over the room. */
  setUp: () => void;
  /** Not now, or Escape: it doesn't come back. */
  notNow: () => void;
}
