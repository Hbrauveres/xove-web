/** Google's window's name: how the page finds it again once Google has cut the link to it. */
export const WINDOW_NAME = "xove-google";

/** The same-origin channel the window's last page tells the page underneath on. */
export const CHANNEL_NAME = "xove-sign-in";

/** Copied into the window's session storage when it opens: how `/signed-in` knows it's in the window. */
export const WINDOW_FLAG_KEY = "xove.signInWindow";

/** Google's window: about 500 × 600, centred over Xovê. */
export const WINDOW_SIZE = { width: 500, height: 600 } as const;

/** Where the window sits in the free space around it: halfway, so centred. */
export const CENTRED = 0.5;

/** How often the page looks whether the window was closed. */
export const CLOSED_CHECK_MS = 500;
