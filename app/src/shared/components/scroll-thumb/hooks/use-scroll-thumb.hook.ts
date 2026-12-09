import { rootScale } from "@shared/utils/root-scale.util";
import { thumbClear } from "../utils/thumb-clear.util";
import { type RefObject, useEffect, useMemo, useState } from "react";
import { THUMB_HIDDEN } from "../constants/scroll-thumb.constants";
import type { Thumb } from "../types/scroll-thumb.types";
import { boxOf, scrollingElement } from "../utils/scroll-source.util";
import { sameThumb, thumbOf } from "../utils/thumb-geometry.util";

/**
 * The bar for a scrolling box (or the window): redrawn as it scrolls, as the window is resized and as what's
 * inside grows; lit while the pointer is over the box's holder (the bar included). Only a change in what's drawn
 * sets state.
 */
export function useScrollThumb(
  scroller: RefObject<HTMLElement | null> | undefined,
  content: RefObject<HTMLElement | null>,
  page: boolean,
) {
  const [thumb, setThumb] = useState<Thumb>(THUMB_HIDDEN);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const element = scrollingElement(scroller, page);
    if (!element) return;
    const clear = thumbClear(page, rootScale());
    const update = () => {
      const next = thumbOf(boxOf(element), clear);
      setThumb((now) => (sameThumb(now, next) ? now : next));
    };
    const source: EventTarget = page ? window : element;
    // The holder, not the box: the bar is the box's sibling, so it stays lit while the pointer reaches for it.
    const pointed: EventTarget = page ? document.documentElement : (element.parentElement ?? element);
    const on = () => setLit(true);
    const off = () => setLit(false);
    update();
    source.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    pointed.addEventListener("pointerenter", on);
    pointed.addEventListener("pointerleave", off);
    const grows = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    for (const watched of [element, content.current]) if (watched) grows?.observe(watched);
    return () => {
      source.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      pointed.removeEventListener("pointerenter", on);
      pointed.removeEventListener("pointerleave", off);
      grows?.disconnect();
    };
  }, [scroller, content, page]);
  return useMemo(() => ({ thumb, lit }), [thumb, lit]);
}
