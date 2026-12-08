/** How a sign-in in Google's window ended, as its last page tells the page underneath. */
export type SignInAnswer = { kind: "done" } | { kind: "failed"; error: string };

/** Where the sign-in opened: Google's window, or this tab when the browser blocked the window. */
export type OpenedIn = "window" | "tab";

/** Where the window opens: the screen position and outer size of the browser window it centres over. */
export type WindowFrame = { left: number; top: number; width: number; height: number };
