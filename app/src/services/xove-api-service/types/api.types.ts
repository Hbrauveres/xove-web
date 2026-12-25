import type { FPS } from "../constants/api.constants";
import type { BannerColours, BannerShows } from "./profile.types";
/** Shapes returned by the Java API. Keep in sync with the records in api/. */

type UserStatus = "NONE" | "PENDING" | "MEMBER" | "DECLINED";

/** A person outside the API: their 8-character code, in capitals without the hyphen. */
export type PersonCode = string;

/** An image's address with its version, or null for the initial on the person's hue. */
type PictureUrl = string | null;

export type Me = {
  email: string;
  name: string;
  code: PersonCode;
  picture: PictureUrl;
  status: UserStatus;
  admin: boolean;
  /** My banner, as a profile sends it; absent from an older API. */
  banner?: string | null;
  bannerColours?: BannerColours | null;
  bannerShows?: BannerShows | null;
  /** "Is this you?" comes before going in; absent from an older API: never asked. */
  confirm?: boolean;
  /** A member still has "Set up your profile" to do; absent from an older API: never asked. */
  setUp?: boolean;
};

export type AccessRequestView = {
  code: PersonCode;
  email: string;
  name: string;
  avatarUrl: string | null;
  message: string | null;
  createdAt: string;
};

export type MemberView = {
  code: PersonCode;
  email: string;
  name: string;
  avatarUrl: string | null;
  admin: boolean;
};

/** What a stream shows. Never a microphone. */
export type StreamKind = "screen" | "camera";

/** The resolution a stream is sent at. A camera goes up to 720p. */
export type StreamQuality = "1080p" | "720p" | "480p";

/** Smooth keeps motion fluid when the connection is tight; Sharp keeps detail readable. */
export type StreamMode = "smooth" | "sharp";

/** Frames a second a screen is sent at. */
export type FrameRate = (typeof FPS)[keyof typeof FPS];

/** What a stream is sent with; its person can change it while sharing. */
export type StreamSettings = {
  quality: StreamQuality;
  mode: StreamMode;
  /** A screen at 60 fps: this browser's choice, which the API isn't told. Absent: 30. */
  fps?: FrameRate;
};

/** One live stream, as GET /api/streams lists it. `since` is an ISO timestamp. */
export type LiveStream = {
  kind: StreamKind;
  code: PersonCode;
  name: string;
  picture: PictureUrl;
  since: string;
  settings: StreamSettings;
  /** True when it's the asking person's. */
  mine: boolean;
};

/** GET /api/streams, and what start/settings/stop answer with. */
export type StreamsState = {
  /** Oldest first. */
  streams: LiveStream[];
  /** Stream places left. */
  free: number;
  /** How many streams can be live at once. Missing from an older API. */
  places?: number;
  /** False when the API doesn't know this person is in the room (after a restart): enter again. */
  seated: boolean;
  /** How full the room is. Missing from an older API. */
  seats?: RoomSeatsState;
  /** Who has which stream on their stage. Missing from an older API. */
  watching?: Watcher[];
  /** Everyone with a seat, since when. Missing from an older API. */
  here?: Arrival[];
};

/** The room's seats: in total, taken (kept ones too), and how many people wait. */
export type RoomSeatsState = { total: number; taken: number; waiting: number };

/** `code` has had a seat since `since` (ISO timestamp), with their name and picture now; `mine` when that's me. */
type Arrival = {
  code: PersonCode;
  name: string;
  picture: PictureUrl;
  since: string;
  mine: boolean;
};

/** `code` has `sharerCode`'s `kind` on their stage; `mine` when that's me. */
type Watcher = { code: PersonCode; sharerCode: PersonCode; kind: StreamKind; mine: boolean };

/** Which LiveKit connection and track a stream comes from. Required to start one. */
export type SharingConnection = {
  participantSid: string;
  trackSid: string;
};

/** POST /api/livekit/token: where and how to join the video room. */
export type LiveKitAccess = {
  url: string;
  room: string;
  identity: string;
  token: string;
};

/**
 * POST /api/room/enter: in the room, waiting in the queue at `place`
 * (1 is next), or a seat held for this person until `until` (ISO timestamp), which is
 * `seconds` from now (the countdown uses the seconds: a browser's clock may be wrong).
 */
export type SeatStatus =
  { status: "in" } | { status: "waiting"; place: number } | { status: "offered"; until: string; seconds: number };

/** What's on my stage, as the API takes it: someone's screen or camera, or null for an empty stage. */
export type WatchingTarget = { sharerCode: PersonCode; kind: StreamKind } | null;
