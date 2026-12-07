import type { ActivityEvent } from "../types/room-view.types";

/** Whose stream ("their", "your"), and which, for the words below. */
type Said = { whose: string; camera: boolean };

/** What they did, after who did it; null for what has no one doing it. */
const WORDS: Record<ActivityEvent["kind"], ((s: Said) => string) | null> = {
  joined: () => "joined",
  left: () => "left",
  started: ({ whose, camera }) => (camera ? `turned on ${whose} camera` : "started sharing"),
  stopped: ({ whose, camera }) => (camera ? `turned off ${whose} camera` : "stopped sharing"),
  reconnected: null,
  comment: () => "commented on your profile",
  reply: () => "replied on your profile",
};

/**
 * What happened, in two parts: who did it (a person's name, drawn apart so it can be capped), and
 * what. I'm "You", plain words like a reconnection: no one to name, the words alone.
 */
export function eventParts(e: ActivityEvent, nameOf: (id: string) => string, meId: string) {
  const words = WORDS[e.kind];
  if (!words) return { who: null, what: "Reconnected" };
  const me = e.actorId === meId;
  const what = words({ whose: me ? "your" : "their", camera: e.stream === "camera" });
  return me ? { who: null, what: `You ${what}` } : { who: nameOf(e.actorId), what };
}

/** What happened, in words: "Ana started sharing", "You joined", "Reconnected", "Ana commented on your profile". */
export function describeEvent(e: ActivityEvent, nameOf: (id: string) => string, meId: string): string {
  const { who, what } = eventParts(e, nameOf, meId);
  return who ? `${who} ${what}` : what;
}
