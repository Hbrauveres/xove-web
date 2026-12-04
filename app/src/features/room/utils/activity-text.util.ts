import type { ActivityEvent } from "../types/room-view.types";

/** Who did it ("Ana", "You"), whose ("their", "your"), and which stream, for the words below. */
type Said = { actor: string; whose: string; camera: boolean };

const WORDS: Record<ActivityEvent["kind"], (s: Said) => string> = {
  joined: ({ actor }) => `${actor} joined`,
  left: ({ actor }) => `${actor} left`,
  started: ({ actor, whose, camera }) => (camera ? `${actor} turned on ${whose} camera` : `${actor} started sharing`),
  stopped: ({ actor, whose, camera }) => (camera ? `${actor} turned off ${whose} camera` : `${actor} stopped sharing`),
  reconnected: () => "Reconnected",
  comment: ({ actor }) => `${actor} commented on your profile`,
  reply: ({ actor }) => `${actor} replied on your profile`,
};

/** What happened, in words: "Ana started sharing", "You joined", "Reconnected", "Ana commented on your profile". */
export function describeEvent(e: ActivityEvent, nameOf: (id: string) => string, meId: string): string {
  const me = e.actorId === meId;
  return WORDS[e.kind]({
    actor: me ? "You" : nameOf(e.actorId),
    whose: me ? "your" : "their",
    camera: e.stream === "camera",
  });
}
