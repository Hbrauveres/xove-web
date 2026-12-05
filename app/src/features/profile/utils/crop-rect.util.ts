import { HALF } from "@shared/constants/math.constants";
import type { CropRect, PixelSize } from "@services/image-service";
import type { CropView } from "../types/crop.types";

/** How much the image is scaled to cover the frame at this zoom. */
const scaleOf = (image: PixelSize, frame: PixelSize, zoom: number) =>
  Math.max(frame.width / image.width, frame.height / image.height) * zoom;

/** The view kept inside the image: the frame never shows past its edges. */
export function clampView(image: PixelSize, frame: PixelSize, view: CropView): CropView {
  const scale = scaleOf(image, frame, view.zoom);
  const roomX = (image.width * scale - frame.width) * HALF;
  const roomY = (image.height * scale - frame.height) * HALF;
  return {
    zoom: view.zoom,
    x: Math.min(roomX, Math.max(-roomX, view.x)),
    y: Math.min(roomY, Math.max(-roomY, view.y)),
  };
}

/** The part of the image the frame holds, in the image's own pixels. */
export function cropRect(image: PixelSize, frame: PixelSize, view: CropView): CropRect {
  const scale = scaleOf(image, frame, view.zoom);
  const width = frame.width / scale;
  const height = frame.height / scale;
  return {
    x: (image.width - width) * HALF - view.x / scale,
    y: (image.height - height) * HALF - view.y / scale,
    width,
    height,
  };
}
