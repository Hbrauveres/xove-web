import { type KeyboardEvent, type PointerEvent, useMemo, useRef } from "react";
import type { ImageKind } from "@services/xove-api-service";
import type { CropView, DragPoint } from "../types/crop.types";
import { keyMove } from "../utils/key-move.util";
import { framePerPixel } from "../utils/stage-place.util";

/**
 * Moving the photo by hand: a drag (held as it goes, so it doesn't stop at the area's edge) or the arrow keys (Shift
 * for a big step), measured in the frame's pixels over the photo area as it's shown; `change` keeps the view inside
 * the photo.
 */
export function usePhotoDrag(change: (next: (v: CropView) => CropView) => void, kind: ImageKind) {
  const dragFrom = useRef<DragPoint | null>(null);
  return useMemo(
    () => ({
      onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        dragFrom.current = { x: e.clientX, y: e.clientY };
      },
      onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
        const from = dragFrom.current;
        if (!from) return;
        const by = framePerPixel(kind, e.currentTarget.clientWidth);
        change((v) => ({ ...v, x: v.x + (e.clientX - from.x) * by, y: v.y + (e.clientY - from.y) * by }));
        dragFrom.current = { x: e.clientX, y: e.clientY };
      },
      onPointerUp: () => {
        dragFrom.current = null;
      },
      onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => {
        const by = keyMove(e.key, e.shiftKey);
        if (!by) return;
        e.preventDefault();
        const step = framePerPixel(kind, e.currentTarget.clientWidth);
        change((v) => ({ ...v, x: v.x + by.x * step, y: v.y + by.y * step }));
      },
    }),
    [change, kind],
  );
}
