import type { LiveFeed, Sharer } from "../../../../types/room-view.types";

/**
 * A preview in words: what's in front, its spoken name, its picture's, its name pill's (the name
 * alone), the small label saying what it is, and the pill's own (it opens their profile).
 */
export function previewWords(s: Sharer, feed: LiveFeed) {
  const what = feed.kind === "camera" ? "camera" : "screen";
  const Whose = s.isMe ? "Your" : `${s.person.name}'s`;
  const pill = s.isMe ? "You" : s.person.name;
  return {
    // The spoken name holds the words shown, so a voice command that says them finds it.
    label: `Watch ${pill} · ${what}`,
    picture: `${Whose} ${what === "screen" ? "shared screen" : "camera"}`,
    pill,
    kind: what === "screen" ? "Screen" : "Camera",
    profile: `${Whose} profile`,
  };
}
