import { PERCENT } from "@shared/constants/math.constants";
import { type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import type { BannerColour } from "@services/xove-api-service";
import { ARROWS, DOT_STEP } from "../constants/profile-banner-cover.constants";
import type { Place } from "../../../types/banner-place.types";
import type { CoverDots, PressedDot } from "../types/profile-banner-cover.types";
import { canMove, moved, shownPlaces } from "../../../utils/dot-place.util";
import { insetPlace } from "../utils/dot-inset.util";

/**
 * The dots, dragged on the cover or moved by the arrow keys (Shift for bigger steps). A drag follows the pointer
 * even past the cover, while the dot stays wholly on it (half a dot in from its edges), and selects nothing. A dot
 * that can't move ignores both.
 */
export function useDotDrag(cover: RefObject<HTMLElement | null>, dots: CoverDots, onMove: (c: BannerColour[]) => void) {
  const pressed = useRef<PressedDot | null>(null);
  const [dragging, setDragging] = useState(false);
  const box = () => cover.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0 };
  /** A place for the dot, kept wholly on the cover. */
  const onCover = (place: Place, dot: HTMLElement) => insetPlace(place, box(), dot.offsetWidth);
  const placeOf = (e: PointerEvent<HTMLElement>): Place => {
    const { left, top, width, height } = box();
    if (!width || !height) return { x: 0, y: 0 };
    return onCover(
      { x: ((e.clientX - left) / width) * PERCENT, y: ((e.clientY - top) / height) * PERCENT },
      e.currentTarget,
    );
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
      onMove(moved(dots, i, onCover({ x: now.x + way.x * step, y: now.y + way.y * step }, e.currentTarget)));
    },
  });
  return { handlersFor, dragging };
}
