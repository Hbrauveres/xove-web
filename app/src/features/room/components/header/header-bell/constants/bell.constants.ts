/** What the bell says while the connection is down. */
export const RECONNECTING = "Connection dropped. Reconnecting";

/** The activity list's width, in px: room for a long name, what happened and the time. */
export const ACTIVITY_WIDTH = 400;

/** How the list opens: hung from the bell's right end, grown from that corner. */
export const ACTIVITY_PANEL = { align: "end", width: ACTIVITY_WIDTH, grow: "corner" } as const;
