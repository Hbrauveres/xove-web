import type { PersonId } from "./room.types";
import type { StreamKind, StreamSettings } from "@services/xove-api-service";
import type { MediaTrack, RemoteVideo } from "@services/livekit-service";

/** A person in the room, me included. `id` is their code ("K7Q4M2XP"), also their video-server identity. */
export type Friend = {
  id: PersonId;
  name: string;
  /** Hue for the avatar background, 0–360. */
  hue: number;
  /** Their picture's address; none, or null, for their initial on their hue. */
  picture?: string | null;
  online: boolean;
};

/** One live stream on the stage: what the API says about it, and its video once it arrives. */
export type LiveFeed = {
  kind: StreamKind;
  startedAt: number;
  /** The quality and mode it's sent with: caps what viewers can pick. */
  settings: StreamSettings;
  /** Someone else's video, once it arrives. */
  remote?: RemoteVideo;
  /** My own video, for my preview. */
  local?: MediaTrack;
};

/** A person with at least one live stream. */
export type Sharer = {
  person: Friend;
  isMe: boolean;
  /** When their oldest live stream started: the longest sharing comes first. */
  since: number;
  screen?: LiveFeed;
  camera?: LiveFeed;
  /** The sound of their screen, when it's someone else's and it's downloaded. */
  sound?: MediaTrack;
  /** They share their screen's sound (whether it's downloaded or not). */
  hasSound?: boolean;
  /** Downloads their sound, or not (a muted thumbnail's isn't downloaded). Only for someone else. */
  setSoundOn?: (on: boolean) => void;
  /** Their voice, when it's someone else's and it's downloaded. */
  voice?: MediaTrack;
  /** Their voice is on (and not muted by them). */
  hasVoice?: boolean;
  /** Speaking right now. */
  speaking?: boolean;
  /** Downloads their voice, or not. Only for someone else. */
  setVoiceOn?: (on: boolean) => void;
};

/** "reconnected": my connection came back after dropping. */
/** What happened; "comment" and "reply" were left on my profile. */
type ActivityKind = "joined" | "left" | "started" | "stopped" | "reconnected" | "comment" | "reply";

export type ActivityEvent = {
  id: string;
  at: number;
  kind: ActivityKind;
  actorId: PersonId;
  /** For "started" and "stopped": which stream. */
  stream?: StreamKind;
};
