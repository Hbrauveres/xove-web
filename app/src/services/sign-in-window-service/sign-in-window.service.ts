import { CHANNEL_NAME, WINDOW_FLAG_KEY, WINDOW_NAME } from "./constants/sign-in-window.constants";
import type { OpenedIn, SignInAnswer } from "./types/sign-in-window.types";
import { answerFrom, isNewBlank, windowFeatures } from "./utils/window-features.util";

/**
 * Google's sign-in window. Google's pages cut the link between the window and this page: the first
 * handle soon reads closed while the window is still open. The window is then found again by its
 * name, once; that handle sees it close, brings it forward and closes it. Its answer comes back on a
 * same-origin channel, never through `window.opener`. `signInWindow` is the one instance.
 */
class SignInWindow {
  #handle: Window | null = null;
  #foundAgain = false;

  /**
   * Opens the sign-in in Google's window, centred over Xovê; in this tab when the browser blocks it
   * (`goTo`, the page's own navigation unless a test gives another).
   */
  open(url: string, goTo: (to: string) => void = (to) => window.location.assign(to)): OpenedIn {
    // Copied into the window's own session storage as it opens, then taken off this tab's.
    sessionStorage.setItem(WINDOW_FLAG_KEY, "1");
    const frame = { left: window.screenX, top: window.screenY, width: window.outerWidth, height: window.outerHeight };
    const opened = window.open(url, WINDOW_NAME, windowFeatures(frame));
    sessionStorage.removeItem(WINDOW_FLAG_KEY);
    if (!opened) {
      goTo(url);
      return "tab";
    }
    this.#handle = opened;
    this.#foundAgain = false;
    return "window";
  }

  /** Whether Google's window is gone (closed by the person, by Cancel, or by itself once done). */
  closed(): boolean {
    const handle = this.#handle;
    if (!handle) return true;
    if (!handle.closed) return false;
    if (this.#foundAgain) return this.reset();
    // Closed, or only cut off by Google: look for it by its name, once.
    this.#foundAgain = true;
    const found = window.open("", WINDOW_NAME);
    if (!found) return this.reset();
    if (isNewBlank(found)) {
      found.close();
      return this.reset();
    }
    this.#handle = found;
    return false;
  }

  /** Brings Google's window to the front ("Show Google's window"). */
  show(): void {
    if (!this.closed()) this.#handle?.focus();
  }

  /** Closes Google's window (Cancel). */
  close(): void {
    if (!this.closed()) this.#handle?.close();
    this.reset();
  }

  /** Listens for how the sign-in ended; returns the way to stop. */
  onAnswer(listener: (answer: SignInAnswer) => void): () => void {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const answer = answerFrom(event.data);
      if (answer) listener(answer);
    };
    return () => channel.close();
  }

  /** From the window's last page: tells the page underneath how the sign-in ended. */
  tell(answer: SignInAnswer): void {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage(answer);
    channel.close();
  }

  /** Whether this page is Google's window (rather than a tab the sign-in fell back to). */
  isThisTheWindow(): boolean {
    return sessionStorage.getItem(WINDOW_FLAG_KEY) === "1";
  }

  /** The window closes itself once it has told the page underneath. */
  closeThisWindow(): void {
    window.close();
  }

  /** Forgets the window: after it closed, and after every test. */
  reset(): true {
    this.#handle = null;
    this.#foundAgain = false;
    return true;
  }
}

export const signInWindow = new SignInWindow();
