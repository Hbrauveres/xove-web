import type { EntryLink } from "@shared/types/entry-link.types";

/** The landing page's header: How it works (a page to come), and Sign in. */
export const HOME_LINKS: EntryLink[] = [{ label: "How it works" }, { label: "Sign in", to: "/sign-in", strong: true }];

/** Join now, in the header and under the headline: Create your account. */
export const HOME_JOIN = { label: "Join now", to: "/create-account" } as const;
