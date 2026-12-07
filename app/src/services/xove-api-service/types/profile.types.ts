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

/** A banner made of colours: saved as `spots`; `bars` may come from older saves. Both draw the same blend. */
type BannerType = "spots" | "bars";

/** One of a banner's colours: `#rrggbb`, its strength (0–100), and its place in percent (0–100). */
export type BannerColour = { colour: string; strength: number; x: number; y: number };

/** A banner's colours, 1 to 3, as the API keeps them. */
export type BannerColours = { type: BannerType; colours: BannerColour[] };

/** What a banner shows: the kept picture, or the colours; null, the picture if any, else the generated one. */
export type BannerShows = "image" | "colours";

/** What my banner shows, and the colours kept for it (left out: the kept ones stay). */
export type BannerLook = { shows: BannerShows; colours?: BannerColours };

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
  /** The banner's kept colours (an older API leaves them out). */
  bannerColours?: BannerColours | null;
  /** What the banner shows; null or left out: the picture if any, else the one drawn from the code. */
  bannerShows?: BannerShows | null;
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

/** A part of a photo, in its own pixels: a square for the picture, 3 : 1 for the banner. */
export type ImageCrop = { x: number; y: number; w: number; h: number };

/**
 * One of my originals: its code, its size, its last crop, whether today's image is cut from it, and the addresses
 * of the photo and of its last cut (a small copy).
 */
export type RecentImage = {
  code: string;
  width: number;
  height: number;
  crop: ImageCrop;
  inUse: boolean;
  original: string;
  cut: string;
};
