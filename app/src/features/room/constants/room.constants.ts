import type { StreamKind } from "@services/xove-api-service";
import type { MyStreamStep } from "../types/room.types";

/** How long the room waits to ask for its seat again after the API couldn't be reached. */
export const SEAT_RETRY_MS = 2000;

/** How many events the activity keeps. */
export const ACTIVITY_KEPT = 30;

export const KINDS: readonly StreamKind[] = ["screen", "camera"];

/** The steps that mean a start is under way: the picker open, or the API not answered yet. */
export const BUSY_STEPS: readonly MyStreamStep[] = ["picking", "starting"];

/** The steps each of my streams may move to from each step. */
export const NEXT_STEPS: Record<MyStreamStep, readonly MyStreamStep[]> = {
  off: ["picking"],
  picking: ["starting", "off"],
  starting: ["live", "off"],
  live: ["stopping", "off"],
  stopping: ["off"],
};

/** What the room says when it can't reach the API for a seat; it keeps trying. */
export const SEAT_FAILED = "Couldn't reach the room. Trying again…";
