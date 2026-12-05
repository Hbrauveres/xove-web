import { type PointerEvent, useRef } from "react";
import type { AreaPoint } from "../types/colour-picker.types";
import { pointIn } from "../utils/area-point.util";

/**
 * The square, dragged: the point follows the pointer while it's pressed, even outside the square, from 0 to 1.
 * The keyboard moves it through the square's own sliders.
 */
export function useAreaDrag(onMove: (point: AreaPoint) => void) {
  const pressed = useRef<number | null>(null);
  const follow = (e: PointerEvent<HTMLElement>) =>
    onMove(pointIn(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY));
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    pressed.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    follow(e);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (pressed.current === e.pointerId) follow(e);
  };
  const onPointerUp = () => {
    pressed.current = null;
  };
  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}
