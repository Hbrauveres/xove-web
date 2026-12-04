/** Where on the screen a screen grew from (a popup's box), in pixels from the window's top left. */
export interface ScreenPlace {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The address under a screen opened over the room: what the room page was showing. */
export interface UnderneathAddress {
  pathname: string;
  search: string;
  hash: string;
}

/**
 * What a history entry holds when a screen was opened over the room: the room's own
 * address, kept underneath, and the popup's box it grew from, if any.
 */
export interface ScreenState {
  underneath: UnderneathAddress;
  /** The page load that opened it: a reload's entry, from an earlier load, shows the screen alone. */
  load: string;
  from?: ScreenPlace | undefined;
}
