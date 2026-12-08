import { type RefObject, useEffect, useState } from "react";
import { AT_THE_TOP } from "../constants/layer-bar.constants";
import { barState, pageName, sameBarState } from "../utils/bar-state.util";

/** The bar's state, read as the layer scrolls (two boxes measured, state set only when it changes). */
export function useLayerBarState(
  scroller: RefObject<HTMLElement | null>,
  bar: RefObject<HTMLElement | null>,
  swaps: boolean,
) {
  const [state, setState] = useState(AT_THE_TOP);
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const update = () => {
      const name = swaps ? pageName(box) : null;
      const barBottom = bar.current?.getBoundingClientRect().bottom ?? 0;
      const next = barState(box.scrollTop, name ? name.getBoundingClientRect().bottom : null, barBottom, swaps);
      setState((now) => (sameBarState(now, next) ? now : next));
    };
    update();
    box.addEventListener("scroll", update, { passive: true });
    return () => box.removeEventListener("scroll", update);
  }, [scroller, bar, swaps]);
  return state;
}
