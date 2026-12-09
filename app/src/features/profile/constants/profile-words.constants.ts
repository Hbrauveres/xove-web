import { NAME_MAX, NAME_MIN } from "./profile-rules.constants";

export const NAME_LENGTH = `A name needs ${NAME_MIN} to ${NAME_MAX} characters.`;
export const NAME_ANGLES = "A name can't have < or >.";
export const NAME_UNSEEN =
  "That name has characters Xovê can't show. Use letters, numbers, spaces, punctuation or emoji.";
export const ABOUT_LONG = "About holds up to 160 characters.";
export const ABOUT_ANGLES = "About can't have < or >.";
export const ABOUT_UNSEEN = "About has characters Xovê can't show. Use letters, numbers, spaces, punctuation or emoji.";
export const HANDLE_NEEDED = "Write your name there, up to 64 characters.";
export const HANDLE_UNSEEN = "That name has characters Xovê can't show.";
export const LINK_HTTPS = "Only https links, up to 512 characters.";
export const NO_ONE = "No one has this code";
export const PROFILE_FAILED = "Couldn't load the profile. Try again.";
export const SAVE_FAILED = "Couldn't save. Try again.";
export const IMAGE_FAILED = "Couldn't save the image. Try again.";
export const ACCOUNT_REMOVE_NOTE = "It goes from your profile. You can add it again any time.";
export const ACCOUNTS_EMPTY = {
  title: "Find me on",
  line: "Where friends can find you: Steam, Discord, Twitch…",
  add: "Add an account",
};
export const ACCOUNTS_NOTE = "Where to reach you outside Xovê.";
/** The same card while its accounts are ordered, and the buttons that start and end it. */
export const ACCOUNTS_ORDER_NOTE = "Drag to order, or use the arrow keys.";
export const ACCOUNTS_REORDER = "Reorder";
export const ACCOUNTS_DONE = "Done";
export const ABOUT_EMPTY = {
  line: "A line about you, for friends who find you.",
  add: "Add a line",
};
