import { HALF, PERCENT } from "@shared/constants/math.constants";
import type { CropRect, PixelSize } from "@services/image-service";
import type { CropView, DragPoint } from "../../../types/crop.types";
import type { OverviewPlace } from "../types/overview-place.types";
import { cropRect } from "../../../utils/crop-rect.util";

/** Where the whole image is drawn in the overview's box: as large as fits, centred. */
export function fitIn(image: PixelSize, box: PixelSize): CropRect {
  const scale = Math.min(box.width / image.width, box.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  return { x: (box.width - width) * HALF, y: (box.height - height) * HALF, width, height };
}

/** The kept window on the overview, in hundredths of its box: the frame's part of the image, where it's drawn. */
export function keptWindow(image: PixelSize, frame: PixelSize, view: CropView, box: PixelSize): CropRect {
  const drawn = fitIn(image, box);
  const kept = cropRect(image, frame, view);
  const scale = drawn.width / image.width;
  return {
    x: ((drawn.x + kept.x * scale) / box.width) * PERCENT,
    y: ((drawn.y + kept.y * scale) / box.height) * PERCENT,
    width: ((kept.width * scale) / box.width) * PERCENT,
    height: ((kept.height * scale) / box.height) * PERCENT,
  };
}

/** A point on the overview, from the page: where in its box (in the box's own units) the pointer is. */
export function pointIn(box: PixelSize, shown: DOMRect, page: DragPoint): DragPoint {
  return {
    x: ((page.x - shown.left) / shown.width) * box.width,
    y: ((page.y - shown.top) / shown.height) * box.height,
  };
}

/** Where on the photo a point of the overview is, in the photo's pixels. */
function onPhoto(image: PixelSize, box: PixelSize, point: DragPoint): DragPoint {
  const drawn = fitIn(image, box);
  return {
    x: ((point.x - drawn.x) / drawn.width) * image.width,
    y: ((point.y - drawn.y) / drawn.height) * image.height,
  };
}

/**
 * How far from the kept part's centre a press on the overview is, in the photo's pixels: inside the window, so a
 * drag carries it from where it was held; elsewhere nothing, so it jumps there.
 */
export function grabOf({ image, frame, view, box }: OverviewPlace, point: DragPoint): DragPoint {
  const kept = cropRect(image, frame, view);
  const at = onPhoto(image, box, point);
  const inside = at.x >= kept.x && at.x <= kept.x + kept.width && at.y >= kept.y && at.y <= kept.y + kept.height;
  const centre = { x: kept.x + kept.width * HALF, y: kept.y + kept.height * HALF };
  return inside ? { x: at.x - centre.x, y: at.y - centre.y } : { x: 0, y: 0 };
}

/** The view with the kept part's centre at a point of the overview (less where it was held), at the same zoom. */
export function viewAt({ image, frame, view, box }: OverviewPlace, point: DragPoint, grab: DragPoint): CropView {
  const scale = Math.max(frame.width / image.width, frame.height / image.height) * view.zoom;
  const at = onPhoto(image, box, point);
  return {
    zoom: view.zoom,
    x: (image.width * HALF - (at.x - grab.x)) * scale,
    y: (image.height * HALF - (at.y - grab.y)) * scale,
  };
}
