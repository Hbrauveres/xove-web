// Google's window in the harness: `window.open` gives the page a stand-in, so nothing really opens,
// and `window.__google` plays Google and the person: sign in (as a new or an existing account), fail,
// or close the window. `&google=blocked` makes the browser block the window.
import { signInWindow } from "@services/sign-in-window-service";
import type { Me } from "@services/xove-api-service";

type Stand = { url: string; closed: boolean; focused: number; features: string };

export function installGoogleWindow(blocked: boolean, signInAs: (me: Partial<Me>) => void) {
  const google = {
    /** The window the page opened last, as the browser holds it, or null. */
    current: null as Stand | null,
    /** Google signs in: the window tells the page and closes. */
    signIn(me: Partial<Me>) {
      signInAs(me);
      signInWindow.tell({ kind: "done" });
      if (google.current) google.current.closed = true;
    },
    /** Google's sign-in fails with the API's code. */
    fail(error: string) {
      signInWindow.tell({ kind: "failed", error });
      if (google.current) google.current.closed = true;
    },
    /** The person closes Google's window. */
    closeByPerson() {
      if (google.current) google.current.closed = true;
    },
  };
  const handle = (stand: Stand) => ({
    // Google's page is another site's: reading where it is throws, as the browser's does; a blank one reads.
    get location(): { href: string } {
      if (stand.url === "about:blank") return { href: "about:blank" };
      throw new DOMException("Blocked a frame from accessing a cross-origin frame", "SecurityError");
    },
    get closed() {
      return stand.closed;
    },
    focus: () => {
      stand.focused += 1;
    },
    close: () => {
      stand.closed = true;
    },
  });
  window.open = ((url?: string | URL, _name?: string, features?: string) => {
    if (url) {
      if (blocked) return null;
      google.current = { url: String(url), closed: false, focused: 0, features: features ?? "" };
      return handle(google.current) as unknown as Window;
    }
    // Found again by its name: the same window while it's open, else a new blank one.
    if (google.current && !google.current.closed) return handle(google.current) as unknown as Window;
    return handle({ url: "about:blank", closed: false, focused: 0, features: "" }) as unknown as Window;
  }) as typeof window.open;
  (window as unknown as { __google: typeof google }).__google = google;
}
