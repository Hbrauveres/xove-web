import type { GoogleSignInState } from "./google-sign-in.types";

/** "Use another account", from a page's side: Google's window state, and the buttons' actions. */
export type SwitchAccount = {
  state: GoogleSignInState;
  /** Opens Google's window with its account chooser; the person is signed out unless another account is picked. */
  switchAccount: () => void;
  /** Cancel: closes the window, and signs the person out. */
  cancel: () => void;
  /** Show Google's window: brings it to the front. */
  show: () => void;
};

/** Where "Use another account" stands: not asked, asked (the window opening), or the window open. */
export type SwitchPhase = "off" | "asked" | "open";
