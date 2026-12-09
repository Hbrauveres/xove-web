import { type RefObject, useLayoutEffect, useState } from "react";
import { rootScale } from "@shared/utils/root-scale.util";
import type { OpenedProfile } from "../../../../types/profile-popup.types";
import type { PopupPlace } from "../types/popup-place.types";
import { popupPlace } from "../utils/popup-place.util";

/** Where the popup sits, measured once it's drawn and again when the window or its content changes. */
export function usePopupPlace(panel: RefObject<HTMLElement | null>, { anchor, side, lineUp }: OpenedProfile) {
  const [place, setPlace] = useState<PopupPlace | null>(null);
  useLayoutEffect(() => {
    const own = panel.current;
    if (!own) return;
    const measure = () => {
      const { width, height } = own.getBoundingClientRect();
      const box = (lineUp ?? anchor).getBoundingClientRect();
      const window = { width: innerWidth, height: innerHeight };
      const next = popupPlace({ anchor: box, side, width, height, window, scale: rootScale() });
      // The same place keeps the same value, so a measure that moved nothing draws nothing.
      setPlace((now) => (now && now.left === next.left && now.top === next.top ? now : next));
    };
    measure();
    const sized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    sized?.observe(own);
    addEventListener("resize", measure);
    return () => {
      sized?.disconnect();
      removeEventListener("resize", measure);
    };
  }, [panel, anchor, side, lineUp]);
  return place;
}
