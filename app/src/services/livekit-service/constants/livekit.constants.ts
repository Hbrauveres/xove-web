import { ConnectionState as LkState, Track } from "livekit-client";
import type { StreamKind } from "@services/xove-api-service";
import type { ConnectionState, VideoRoomState } from "../types/livekit.types";

export const NOT_CONNECTED = "Not connected to the video server yet.";
export const CANT_CONNECT = "Couldn't connect to the video server.";

/** What a failed action says. */
export const COULDNT = {
  share: "Couldn't start sharing your screen.",
  camera: "Couldn't turn on your camera.",
  change: "Couldn't change what you share.",
  switchCamera: "Couldn't switch to that camera.",
} as const;

/** Where each kind of my streams is published. */
export const SOURCE: Record<StreamKind, Track.Source> = {
  screen: Track.Source.ScreenShare,
  camera: Track.Source.Camera,
};

/** LiveKit's connection states, as the room shows them. */
export const CONNECTION: Record<LkState, ConnectionState> = {
  [LkState.Connecting]: "connecting",
  [LkState.Connected]: "connected",
  [LkState.Reconnecting]: "reconnecting",
  [LkState.SignalReconnecting]: "reconnecting",
  [LkState.Disconnected]: "disconnected",
};

/**
 * How the room is made. A video is asked for at the screen's real pixels (unset, LiveKit counts one
 * per page pixel up to 200% scaling), and copies nobody watches aren't sent.
 */
export const ROOM_OPTIONS = { adaptiveStream: { pixelDensity: "screen" }, dynacast: true } as const;

/** How many joins and leaves the room keeps. */
export const PRESENCE_KEPT = 30;

/** The room before it's joined. */
export const START: VideoRoomState = {
  publishing: { screen: false, camera: false },
  local: {},
  screenSurface: undefined,
  cameraId: undefined,
  voice: false,
  localVoice: undefined,
  micInput: undefined,
  voiceSpeaking: false,
  soundHeld: false,
  connection: "connecting",
  others: [],
  remote: {},
  cameraProblem: null,
  cardGaveUp: 0,
  presence: [],
  error: null,
};

/**
 * Who's speaking: a heard voice's level over this line is speech (a sender's noise gate sends true
 * silence between words, so the line sits just above it), read every tick.
 */
export const ACTIVITY_LINE = 0.02;
export const ACTIVITY_TICK_MS = 33;

/** A card share's two tracks: the names viewers tell them apart by, and each one's height. */
export const CARD_HIGH = { name: "screen", height: 1080 } as const;
export const CARD_LOW = { name: "screen-low", height: 720 } as const;

/** H.264 as the graphics card encodes it (constrained baseline, level 3.1's profile id). */
export const CARD_PROFILE = "42001f";

/** What the sharer reads when the card stopped keeping up. */
export const CARD_GAVE_UP = "Your graphics card couldn't keep up at 60 fps. Now sending at 30 fps.";

/** How often both sides look at a card share's numbers. */
export const CARD_WATCH_MS = 1000;
/** Seconds in a row the card must fall behind before it's given up on. */
export const CARD_BEHIND_SECONDS = 5;
/** Under this many frames captured a second, sending fewer says nothing about the card. */
export const CARD_MIN_CAPTURED = 35;
/** The share of the captured frames the card must send. */
export const CARD_SENT_SHARE = 0.75;

/** A viewer's big picture frozen this long within the window goes to the small track... */
export const FROZEN_SECONDS = 1;
export const FROZEN_WINDOW = 6;
/** ...and tries the big one again after this long. */
export const RETRY_HIGH_MS = 30_000;
