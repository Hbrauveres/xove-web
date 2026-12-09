import type { EntryLink } from "@shared/types/entry-link.types";
import type { SignInKind, SignInWords } from "../types/sign-in-page.types";

/** Each card's words: Sign in leads to Create your account, and back. */
export const SIGN_IN_WORDS: Record<SignInKind, SignInWords> = {
  "sign-in": {
    title: "Sign in",
    lede: "Welcome back. Your rooms and friends are where you left them.",
    other: { question: "New to Xovê?", link: "Create an account", to: "/create-account" },
  },
  "create-account": {
    title: "Create your account",
    lede: "Xovê is for friends: sign up, then a friend adds you to their room.",
    other: { question: "Already have an account?", link: "Sign in", to: "/sign-in" },
  },
};

/** The cards' header: What is Xovê? (a page to come). */
export const SIGN_IN_LINKS: EntryLink[] = [{ label: "What is Xovê?" }];
