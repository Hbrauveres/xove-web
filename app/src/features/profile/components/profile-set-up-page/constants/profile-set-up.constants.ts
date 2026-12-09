import type { EntryLink } from "@shared/types/entry-link.types";

/** Set up your profile's words, besides its card's. */
export const SET_UP_COPY = {
  failed: "Couldn't save your name. Try again.",
} as const;

/** The card's header: What is Xovê? (a page to come), as on "Is this you?". */
export const SET_UP_LINKS: EntryLink[] = [{ label: "What is Xovê?" }];
