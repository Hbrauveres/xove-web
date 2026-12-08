import { type RefObject, useLayoutEffect, useState } from "react";
import type { ScrollMore } from "../types/people-list.types";
import { scrollMore } from "../utils/scroll-more.util";

/** Which edges of a scrolling list have more, followed as it scrolls, resizes or its rows change. */
export function useScrollMore(list: RefObject<HTMLElement | null>, rows: number): ScrollMore {
  const [more, setMore] = useState<ScrollMore>("none");
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const look = () => setMore(scrollMore(el));
    look();
    el.addEventListener("scroll", look, { passive: true });
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(look);
    sizes?.observe(el);
    return () => {
      el.removeEventListener("scroll", look);
      sizes?.disconnect();
    };
  }, [list, rows]);
  return more;
}
