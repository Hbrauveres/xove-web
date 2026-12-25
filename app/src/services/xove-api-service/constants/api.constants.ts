/** Where the browser goes to start Google login. A full page navigation, not a fetch. */
const GOOGLE_LOGIN_URL = "/api/oauth2/authorization/google";

/** Google's sign-in, in its window: it comes back to `/signed-in`. */
export const GOOGLE_WINDOW_URL = `${GOOGLE_LOGIN_URL}?next=signed-in`;

/** "Use another account": the same, with Google's account chooser. */
export const GOOGLE_CHOOSER_URL = `${GOOGLE_WINDOW_URL}&choose=1`;

/** What a failed request says when the API gives no message of its own. */
export const FALLBACK_MESSAGES: Record<number, string> = {
  401: "Your session ended. Sign in again.",
  403: "You don't have permission to do that.",
  404: "That no longer exists.",
  409: "That was already done.",
};

/** What a failed request says when the API gives neither a message nor a known status. */
export const DEFAULT_ERROR_MESSAGE = "Something went wrong. Try again.";

/** The status the API answers when there's no session: the person is signed out. */
export const SIGNED_OUT_STATUS = 401;

/** The frame rates a screen can be sent at. */
export const FPS = { standard: 30, high: 60 } as const;
