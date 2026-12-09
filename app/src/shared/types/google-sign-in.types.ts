/** Google's sign-in, from the page's side: nothing open, waiting for its window, or ended with an error code. */
export type GoogleSignInState = { step: "idle" } | { step: "waiting" } | { step: "failed"; error: string };

/** What the hook gives a page: the state, and the buttons' actions. */
export type GoogleSignIn = {
  state: GoogleSignInState;
  /** Opens Google's window at `url` (in this tab when blocked); does nothing while one is open. */
  start: (url: string) => void;
  /** Cancel: closes the window and puts the page back. */
  cancel: () => void;
  /** Show Google's window: brings it to the front. */
  show: () => void;
};
