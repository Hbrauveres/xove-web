/** The day profiles reached everyone: members who joined before it are invited to set theirs up. */
export const PROFILES_DAY = "2026-12-09";

export const INVITE_COPY = {
  title: "Set up your profile",
  line: "Xovê has profiles now. Yours is still empty.",
  setUp: "Edit my profile",
  notNow: "Not now",
  tilesLabel: "What a profile holds",
  tiles: [
    { name: "Picture", now: "Just your initial" },
    { name: "Banner", now: "Drawn from your code" },
    { name: "About you", now: "Empty" },
    { name: "Where to find you", now: "Empty" },
  ],
} as const;

/** The picture's size on the card, in px. */
export const INVITE_FACE = 88;
