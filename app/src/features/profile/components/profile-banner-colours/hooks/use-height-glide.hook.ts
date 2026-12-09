import { type RefObject, useLayoutEffect, useRef } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { HEIGHT_GLIDE_MS } from "../constants/profile-banner-colours.constants";

/**
 * When `size` changes (how many colours are in use), the holder's height glides from what it was to what it is now,
 * so the card grows and shrinks smoothly (workspace spec 0296); its CSS gives the transition. Instant with reduced
 * motion.
 */
export function useHeightGlide(holder: RefObject<HTMLElement | null>, size: number) {
  const last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = holder.current;
    if (!el) return;
    const from = last.current;
    const to = el.offsetHeight;
    last.current = to;
    if (from === null || from === to || reducedMotion()) return;
    el.style.setProperty("height", `${from}px`);
    void el.offsetHeight;
    el.style.setProperty("height", `${to}px`);
    const timer = setTimeout(() => el.style.removeProperty("height"), HEIGHT_GLIDE_MS);
    return () => {
      clearTimeout(timer);
      el.style.removeProperty("height");
    };
  }, [holder, size]);
}
