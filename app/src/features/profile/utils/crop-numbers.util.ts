import type { ImageCrop, ImageKind, RecentImage } from "@services/xove-api-service";
import type { PixelSize } from "@services/image-service";
import { HALF } from "@shared/constants/math.constants";
import { CROP_SIZE, MIN_CROP_SIDE, ZOOM_MAX, ZOOM_MIN } from "../constants/crop.constants";
import type { CropView } from "../types/crop.types";
import type { EditorPhoto } from "../types/image-editor.types";
import { cropRect } from "./crop-rect.util";

/** The kind's shape: how many times wider than tall. */
const ratioOf = (kind: ImageKind) => CROP_SIZE[kind].width / CROP_SIZE[kind].height;

/** The tallest crop of the kind's shape the photo holds: what the frame keeps at zoom 1. */
const tallest = (image: PixelSize, kind: ImageKind) => Math.min(image.height, image.width / ratioOf(kind));

/** A whole number kept between two others. */
const within = (n: number, low: number, high: number) => Math.min(high, Math.max(low, Math.round(n)));

/** The zoom kept from the frame covered (1) up to where the crop would be smaller than the API keeps. */
export function zoomWithin(image: PixelSize, kind: ImageKind, zoom: number): number {
  const ceiling = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, tallest(image, kind) / MIN_CROP_SIDE));
  return Math.min(ceiling, Math.max(ZOOM_MIN, zoom));
}

/** The part of the photo the frame holds, as the API takes it: whole pixels, exactly the kind's shape, inside. */
export function cropOfView(image: PixelSize, kind: ImageKind, view: CropView): ImageCrop {
  const rect = cropRect(image, CROP_SIZE[kind], view);
  const ratio = ratioOf(kind);
  const h = within(rect.height, Math.min(MIN_CROP_SIDE, image.height), Math.floor(tallest(image, kind)));
  const w = h * ratio;
  return { x: within(rect.x, 0, image.width - w), y: within(rect.y, 0, image.height - h), w, h };
}

/** Where a saved crop puts the photo in the frame: its zoom and how far its centre moved. */
export function viewOfCrop(image: PixelSize, kind: ImageKind, crop: ImageCrop): CropView {
  const frame = CROP_SIZE[kind];
  const cover = Math.max(frame.width / image.width, frame.height / image.height);
  const scale = frame.height / crop.h;
  return {
    zoom: scale / cover,
    x: ((image.width - crop.w) * HALF - crop.x) * scale,
    y: ((image.height - crop.h) * HALF - crop.y) * scale,
  };
}

/** One of my originals, loaded, as an editor holds it: at its last crop. */
export const openedAt = (image: ImageBitmap, kind: ImageKind, original: RecentImage): EditorPhoto => ({
  image,
  start: viewOfCrop(image, kind, original.crop),
  from: { original },
});
