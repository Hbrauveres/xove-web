import type { RefObject } from "react";
import type { ScrollBox } from "../types/scroll-thumb.types";

/** The element that scrolls: the given box, or the window's own (the document's scrolling element). */
export function scrollingElement(scroller: RefObject<HTMLElement | null> | undefined, page: boolean): Element | null {
  return page ? document.scrollingElement : (scroller?.current ?? null);
}

/** A scrolling element's measures. */
export function boxOf(element: Element): ScrollBox {
  return { client: element.clientHeight, scroll: element.scrollHeight, top: element.scrollTop };
}
