import type { PersonCode } from "./api.types";

/** The networks "Find me on" can name, as the API names them. */
export type Network =
  | "X"
  | "INSTAGRAM"
  | "TIKTOK"
  | "YOUTUBE"
  | "TWITCH"
  | "DISCORD"
  | "STEAM"
  | "XBOX"
  | "PLAYSTATION"
  | "GITHUB"
  | "REDDIT"
  | "BLUESKY";

/** An account on another network: the name there, and an `https` link or null. */
export type Account = { network: Network; handle: string; url: string | null };

/** A member's profile. `picture` and `banner` are addresses, or null for the person's hue. */
export type Profile = {
  code: PersonCode;
  name: string;
  /** The last 5, newest first, without the ones their owner hid. */
  previousNames: string[];
  about: string | null;
  /** In their owner's order. */
  accounts: Account[];
  picture: string | null;
  banner: string | null;
  /** The day the account was made, `YYYY-MM-DD` (an older API leaves it out). */
  joined?: string;
  /** Only for admins: the names their owner hid. */
  hiddenNames?: string[];
};

/** My own profile, with how many renames are left now and, when none, from when one is. */
export type MyProfile = { profile: Profile; nameChangesLeft: number; nextNameChangeAt: string | null };

/** What the edit page saves at once. */
export type ProfileUpdate = { name: string; about: string; accounts: Account[] };

/** A search result: the code tells two people with the same name apart. */
export type PersonResult = { code: PersonCode; name: string; picture: string | null };

/** A comment on a profile, or a reply under one (replies have none of their own). */
export type ProfileComment = {
  code: string;
  /** Who wrote it. */
  author: PersonCode;
  name: string;
  picture: string | null;
  text: string;
  at: string;
  /** I wrote it, it's on my profile, or I'm an admin. */
  canDelete: boolean;
  replies: ProfileComment[];
};

/** A profile's comments, oldest first; none, with `on` false, when its owner turned them off. */
export type ProfileComments = { on: boolean; count: number; comments: ProfileComment[] };

/** A profile's two images. */
export type ImageKind = "picture" | "banner";
