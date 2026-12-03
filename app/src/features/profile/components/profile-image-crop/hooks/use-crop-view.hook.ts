import { type KeyboardEvent, type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import type { PixelSize } from "@services/image-service";
import type { CropView, DragPoint } from "../types/crop.types";
import { clampView, cropRect } from "../utils/crop-rect.util";
import { keyMove } from "../utils/key-move.util";

/**
 * The crop's frame: a canvas drawn at the API's size (shown smaller), so what's seen is what's
 * kept. Dragging (or the arrow keys) moves the image, the slider zooms; the frame never shows past
 * the image's edges.
 */
export function useCropView(canvas: RefObject<HTMLCanvasElement | null>, image: ImageBitmap, size: PixelSize) {
  const [view, setView] = useState<CropView>({ zoom: 1, x: 0, y: 0 });
  const dragFrom = useRef<DragPoint | null>(null);
  const move = (dx: number, dy: number) => setView((v) => clampView(image, size, { ...v, x: v.x + dx, y: v.y + dy }));

  useEffect(() => {
    const draw = canvas.current?.getContext("2d");
    if (!draw) return;
    const r = cropRect(image, size, view);
    draw.clearRect(0, 0, size.width, size.height);
    draw.drawImage(image, r.x, r.y, r.width, r.height, 0, 0, size.width, size.height);
  }, [canvas, image, size, view]);

  /** A pointer's move in the page's pixels, as the canvas's own. */
  const ratio = () => size.width / (canvas.current?.clientWidth || size.width);
  return {
    view,
    zoom: (zoom: number) => setView((v) => clampView(image, size, { ...v, zoom })),
    onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragFrom.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
      if (!dragFrom.current) return;
      move((e.clientX - dragFrom.current.x) * ratio(), (e.clientY - dragFrom.current.y) * ratio());
      dragFrom.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: () => {
      dragFrom.current = null;
    },
    onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => {
      const by = keyMove(e.key, e.shiftKey);
      if (!by) return;
      e.preventDefault();
      move(by.x * ratio(), by.y * ratio());
    },
  };
}
