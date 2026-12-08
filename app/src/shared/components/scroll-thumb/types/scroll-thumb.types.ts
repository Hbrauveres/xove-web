import type { RefObject } from "react";

/** A scrolling box's measures, in pixels: what shows, all there is, and how far it's scrolled. */
export interface ScrollBox {
  client: number;
  scroll: number;
  top: number;
}

/** Where the bar is drawn: whether it shows, its length and its distance from the box's top. */
export interface Thumb {
  shown: boolean;
  length: number;
  offset: number;
}

export interface ScrollThumbProps {
  /** The box that scrolls; its holder must be positioned and the same size. Not used with `page`. */
  scroller?: RefObject<HTMLElement | null>;
  /** What's inside it, watched for growing (more comments loaded, a section opened). */
  content: RefObject<HTMLElement | null>;
  /** The window's own scrolling, the bar fixed at its side: the page's scrollbar is then hidden. */
  page?: boolean;
}
