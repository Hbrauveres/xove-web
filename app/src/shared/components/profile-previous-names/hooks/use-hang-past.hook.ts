import { rootScale } from "@shared/utils/root-scale.util";
import { useLayoutEffect, type RefObject } from "react";
import { WINDOW_EDGE } from "../constants/profile-previous-names.constants";

/**
 * The panel hangs past whatever holds it (a card in a scrolling list, a popup): it's drawn in the
 * browser's top layer, so nothing clips it and it sits over any dialog, placed under the control it
 * hangs from (moved left only as far as it needs to stay inside the window), and following it while
 * what holds it scrolls or the window resizes.
 */
export function useHangPast(panel: RefObject<HTMLElement | null>, from: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const place = () => {
      const at = from.current?.getBoundingClientRect();
      if (!at) return;
      const left = Math.min(at.left, window.innerWidth - el.offsetWidth - WINDOW_EDGE * rootScale());
      el.style.setProperty("--from-left", `${left}px`);
      el.style.setProperty("--from-bottom", `${at.bottom}px`);
    };
    // Where the browser has a top layer (every one the app supports): the panel goes there.
    if (el.showPopover) {
      el.setAttribute("popover", "manual");
      el.showPopover();
    }
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [panel, from]);
}
