import { rootScale } from "@shared/utils/root-scale.util";
import { type RefObject, useLayoutEffect, useState } from "react";
import type { PickerPlace } from "../types/colour-picker.types";
import { pickerPlace } from "../utils/picker-place.util";

/** Where the open picker floats, measured from its button as it opens and again when the window resizes or scrolls. */
export function usePickerPlace(anchor: RefObject<HTMLElement | null>, open: boolean): PickerPlace | null {
  const [place, setPlace] = useState<PickerPlace | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const button = anchor.current?.getBoundingClientRect();
      if (button)
        setPlace(pickerPlace(button, { width: window.innerWidth, height: window.innerHeight, scale: rootScale() }));
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [anchor, open]);
  return open ? place : null;
}
