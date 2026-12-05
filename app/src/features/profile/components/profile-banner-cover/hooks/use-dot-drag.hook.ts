import { type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import type { BannerColour } from "@services/xove-api-service";
import { EDGE } from "../../../constants/banner-place.constants";
import { ARROWS, DOT_STEP } from "../constants/profile-banner-cover.constants";
import type { Place } from "../../../types/banner-place.types";
import type { CoverDots, PressedDot } from "../types/profile-banner-cover.types";
import { canMove, moved, shownPlaces } from "../../../utils/dot-place.util";

/**
 * The dots, dragged on the cover or moved by the arrow keys (Shift for bigger steps). A drag follows the pointer
 * even past the cover, while the dot stays on it, and selects nothing. A dot that can't move ignores both.
 */
export function useDotDrag(cover: RefObject<HTMLElement | null>, dots: CoverDots, onMove: (c: BannerColour[]) => void) {
  const pressed = useRef<PressedDot | null>(null);
  const [dragging, setDragging] = useState(false);
  const placeOf = (e: PointerEvent<HTMLElement>): Place => {
    const box = cover.current?.getBoundingClientRect();
    if (!box?.width || !box.height) return { x: 0, y: 0 };
    return { x: ((e.clientX - box.left) / box.width) * EDGE, y: ((e.clientY - box.top) / box.height) * EDGE };
  };
  const end = () => {
    pressed.current = null;
    setDragging(false);
  };
  const handlersFor = (i: number) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!canMove(dots, i) || e.target !== e.currentTarget) return;
      e.preventDefault();
      e.currentTarget.focus();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      pressed.current = { dot: i, pointer: e.pointerId };
      setDragging(true);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (pressed.current?.dot === i && pressed.current.pointer === e.pointerId) onMove(moved(dots, i, placeOf(e)));
    },
    onPointerUp: end,
    onPointerCancel: end,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const way = ARROWS[e.key];
      const now = shownPlaces(dots)[i];
      if (!way || !now) return;
      e.preventDefault();
      const step = e.shiftKey ? DOT_STEP.large : DOT_STEP.small;
      onMove(moved(dots, i, { x: now.x + way.x * step, y: now.y + way.y * step }));
    },
  });
  return { handlersFor, dragging };
}
