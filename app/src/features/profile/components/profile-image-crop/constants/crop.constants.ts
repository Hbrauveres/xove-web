import type { ImageKind } from "@services/xove-api-service";
import type { PixelSize } from "@services/image-service";

/** What the API takes, exactly: a square picture, a 3 : 1 banner. */
export const CROP_SIZE: Record<ImageKind, PixelSize> = {
  picture: { width: 512, height: 512 },
  banner: { width: 1500, height: 500 },
};
/** Zoom: from the whole frame covered, up to 4 times that. */
export const ZOOM_MAX = 4;
export const ZOOM_STEP = 0.01;
/** An arrow key moves the image this many of the frame's pixels; with Shift, ten times. */
export const KEY_STEP = 8;
export const KEY_STEP_BIG = 80;
/** Half a length: an image and its frame are centred on each other. */
export const HALF = 0.5;
