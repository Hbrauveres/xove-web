import { useLayoutEffect, type RefObject } from "react";
import { WINDOW_MARGIN_PX } from "../constants/dropdown.constants";
import { keptInside } from "../utils/kept-inside.util";

/**
 * The shift a centred panel takes, as `--kept-shift`, so it stays inside the window: measured as it
 * opens and on resize.
 */
export function useKeptInside(panel: RefObject<HTMLElement | null>, on: boolean) {
  useLayoutEffect(() => {
    const el = panel.current;
    if (!on || !el) return;
    const place = () => {
      el.style.setProperty("--kept-shift", "0px");
      const { left, right } = el.getBoundingClientRect();
      el.style.setProperty("--kept-shift", `${keptInside(left, right, window.innerWidth, WINDOW_MARGIN_PX)}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [panel, on]);
}
