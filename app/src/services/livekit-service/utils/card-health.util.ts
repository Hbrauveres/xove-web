import { CARD_BEHIND_SECONDS, CARD_MIN_CAPTURED, CARD_SENT_SHARE } from "../constants/livekit.constants";
import type { CardSample } from "../types/livekit.types";

/** A sender's stats as frames captured and sent a second; paused when nobody's watching. */
export function cardSample(report: Iterable<Record<string, unknown>>): CardSample {
  const sample: CardSample = { captured: 0, sent: 0, active: false };
  for (const stat of report) {
    const fps = typeof stat.framesPerSecond === "number" ? stat.framesPerSecond : 0;
    if (stat.type === "media-source" && stat.kind === "video") sample.captured = fps;
    if (stat.type === "outbound-rtp" && stat.kind === "video") {
      sample.sent = fps;
      sample.active = stat.active !== false;
    }
  }
  return sample;
}

/** How many seconds in a row the card is behind, after this one. */
export function behindAfter(before: number, { captured, sent, active }: CardSample): number {
  const behind = active && captured > CARD_MIN_CAPTURED && sent < captured * CARD_SENT_SHARE;
  return behind ? before + 1 : 0;
}

export const cardGaveUp = (behind: number) => behind >= CARD_BEHIND_SECONDS;
