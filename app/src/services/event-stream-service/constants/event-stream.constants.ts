import type { XoveEventType } from "../types/xove-event.types";

/** Where each tab's stream of events is. */
export const EVENTS_URL = "/api/events";

/** Every event this app knows; any other (from a newer API) is dropped. */
export const EVENT_TYPES: readonly XoveEventType[] = [
  "snapshot",
  "stream.updated",
  "stream.ended",
  "seats.updated",
  "watch.updated",
  "watch.cleared",
  "person.arrived",
  "person.left",
  "person.changed",
  "profile.changed",
  "comments.changed",
  "comment.added",
  "seat.updated",
  "access.updated",
  "access.requested",
  "access.decided",
  "member.added",
  "member.removed",
];

/**
 * How long to wait before opening the stream again when the browser has given up on it (a refusal,
 * the API away for a deploy): a second, then twice as long each time, at most 30 seconds.
 */
export const RECONNECT_FIRST_MS = 1000;
export const RECONNECT_GROWTH = 2;
export const RECONNECT_MOST_MS = 30_000;

/**
 * A page that joins late (the room, after sign-in) hears the last snapshot and every event since.
 * Past this many, the stream opens again for a fresh snapshot instead of keeping them all.
 */
export const REPLAY_LIMIT = 500;
