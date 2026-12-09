import { rootScale } from "@shared/utils/root-scale.util";
import { thumbClear } from "../utils/thumb-clear.util";
import { type PointerEvent as ReactPointerEvent, type RefObject, useCallback, useMemo, useState } from "react";
import { boxOf, scrollingElement } from "../utils/scroll-source.util";
import { scrollPerPixel } from "../utils/thumb-geometry.util";

/** Dragging the bar scrolls its box in step with it; the pointer stays with the bar until it's let go. */
export function useThumbDrag(scroller: RefObject<HTMLElement | null> | undefined, page: boolean) {
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const element = scrollingElement(scroller, page);
      if (!element || e.button !== 0) return;
      e.preventDefault();
      const bar = e.currentTarget;
      bar.setPointerCapture?.(e.pointerId);
      const from = e.clientY;
      const start = element.scrollTop;
      const step = scrollPerPixel(boxOf(element), thumbClear(page, rootScale()));
      const move = (m: PointerEvent) => {
        element.scrollTop = start + (m.clientY - from) * step;
      };
      const up = () => {
        setDragging(false);
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("pointerup", up);
        bar.removeEventListener("pointercancel", up);
      };
      setDragging(true);
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
      bar.addEventListener("pointercancel", up);
    },
    [scroller, page],
  );
  return useMemo(() => ({ dragging, onPointerDown }), [dragging, onPointerDown]);
}
