import { FROZEN_SECONDS, FROZEN_WINDOW } from "../constants/livekit.constants";

/** The total seconds a received video has been frozen, from its stats. */
export function frozenSeconds(report: Iterable<Record<string, unknown>>): number {
  for (const stat of report) {
    if (stat.type === "inbound-rtp" && stat.kind === "video") {
      return typeof stat.totalFreezesDuration === "number" ? stat.totalFreezesDuration : 0;
    }
  }
  return 0;
}

/** The readings kept, one a second, with the newest. */
export const withReading = (readings: readonly number[], frozen: number) =>
  [...readings, frozen].slice(-(FROZEN_WINDOW + 1));

/** Whether the picture froze too much within the readings. */
export const frozeTooMuch = (readings: readonly number[]) =>
  (readings.at(-1) ?? 0) - (readings[0] ?? 0) > FROZEN_SECONDS;
