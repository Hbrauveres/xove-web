import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  type WheelEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { PixelSize } from "@services/image-service";
import { CROP_START, WHEEL_STEP, ZOOM_MAX, ZOOM_MIN } from "../constants/crop.constants";
import type { CropView, DragPoint, HeldView } from "../types/crop.types";
import { clampView, cropRect } from "../utils/crop-rect.util";
import { keyMove } from "../utils/key-move.util";

/**
 * The crop's frame: a canvas drawn at the API's size (shown smaller), so what's seen is what's
 * kept. Dragging (or the arrow keys) moves the image; the slider, its magnifiers or the wheel zoom; the frame never
 * shows past the image's edges. With no image, nothing is drawn; a new image starts whole and centred.
 */
export function useCropView(canvas: RefObject<HTMLCanvasElement | null>, image: ImageBitmap | null, size: PixelSize) {
  // The view is kept with the image it was made on: another image starts from CROP_START.
  const [held, setHeld] = useState<HeldView>({ image, view: CROP_START });
  const view = held.image === image ? held.view : CROP_START;
  const dragFrom = useRef<DragPoint | null>(null);
  const change = (next: (v: CropView) => CropView) =>
    setHeld((h) => {
      const from = h.image === image ? h.view : CROP_START;
      return { image, view: image ? clampView(image, size, next(from)) : from };
    });
  const move = (dx: number, dy: number) => change((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  const zoom = (to: number) => change((v) => ({ ...v, zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, to)) }));

  useEffect(() => {
    const draw = canvas.current?.getContext("2d");
    if (!draw || !image) return;
    const r = cropRect(image, size, view);
    draw.clearRect(0, 0, size.width, size.height);
    draw.drawImage(image, r.x, r.y, r.width, r.height, 0, 0, size.width, size.height);
  }, [canvas, image, size, view]);

  /** A pointer's move in the page's pixels, as the canvas's own. */
  const ratio = () => size.width / (canvas.current?.clientWidth || size.width);
  return {
    view,
    zoom,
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
    onWheel: (e: WheelEvent<HTMLCanvasElement>) => zoom(view.zoom - Math.sign(e.deltaY) * WHEEL_STEP),
    onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => {
      const by = keyMove(e.key, e.shiftKey);
      if (!by) return;
      e.preventDefault();
      move(by.x * ratio(), by.y * ratio());
    },
  };
}
