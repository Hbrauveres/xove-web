import { type RefObject, useEffect, useState } from "react";
import type { HeldPlace } from "../types/toast.types";

/**
 * The box `over` holds on the screen, measured again when it or the window changes size and when
 * fullscreen starts or ends (the toast is then drawn in the fullscreen element). Null without one.
 */
export function useHeldPlace(over: RefObject<HTMLElement | null> | undefined): HeldPlace | null {
  const [place, setPlace] = useState<HeldPlace | null>(null);
  useEffect(() => {
    const box = over?.current;
    if (!box) return;
    const measure = () => {
      const r = box.getBoundingClientRect();
      setPlace({
        host: document.fullscreenElement ?? document.body,
        top: r.top,
        left: r.left,
        right: window.innerWidth - r.right,
      });
    };
    measure();
    const sized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    sized?.observe(box);
    window.addEventListener("resize", measure);
    document.addEventListener("fullscreenchange", measure);
    return () => {
      sized?.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("fullscreenchange", measure);
    };
  }, [over]);
  return place;
}
