import type { RefObject } from "react";

export interface ToastProps {
  /** On a page outside the room: at the window's top centre, staying there as the page scrolls. */
  page?: boolean | undefined;
  /**
   * What it sits at the top centre of (the room's player): it's drawn over everything, a popup
   * included, in the page's top layer (or the fullscreen element's), placed over that box.
   */
  over?: RefObject<HTMLElement | null> | undefined;
}

/** Where the box it sits over is, and the element it's drawn in. */
export type HeldPlace = { host: Element; top: number; left: number; right: number };
