import { vi } from "vitest";

/** Google's window as the browser holds it: open or not, cut off from the page or not, how often brought forward. */
type BrowserWindow = { url: string; open: boolean; cut: boolean; focused: number };

/**
 * `window.open` for the tests: Google's window, which Google can cut off from the page (its first
 * handle then reads closed) and the person can close; finding it again by its name, as the browser
 * does; a blocked window. Nothing opens for real.
 */
export function installFakeWindows() {
  const browser = {
    /** The browser blocks the next windows. */
    blocked: false,
    /** The window opened last, as the browser holds it. */
    current: null as BrowserWindow | null,
    /** New blank windows made by a search by name that found nothing (each closed right away by the page, or not). */
    blanks: [] as { closed: boolean }[],
    /** Google cuts the window off from the page. */
    cutByGoogle() {
      if (browser.current) browser.current.cut = true;
    },
    /** The person closes the window. */
    closeByPerson() {
      if (browser.current) browser.current.open = false;
    },
  };

  const handleOf = (real: BrowserWindow, foundAgain: boolean) => ({
    get closed() {
      return !real.open || (!foundAgain && real.cut);
    },
    focus: () => {
      real.focused += 1;
    },
    close: () => {
      real.open = false;
    },
    get location(): { href: string } {
      throw new DOMException("Blocked a frame from accessing a cross-origin frame", "SecurityError");
    },
  });

  vi.spyOn(window, "open").mockImplementation((url?: string | URL) => {
    if (url) {
      if (browser.blocked) return null;
      browser.current = { url: String(url), open: true, cut: false, focused: 0 };
      return handleOf(browser.current, false) as unknown as Window;
    }
    if (browser.current?.open) return handleOf(browser.current, true) as unknown as Window;
    const blank = {
      closed: false,
      close: () => {
        blank.closed = true;
      },
      location: { href: "about:blank" },
    };
    browser.blanks.push(blank);
    return blank as unknown as Window;
  });
  return browser;
}
