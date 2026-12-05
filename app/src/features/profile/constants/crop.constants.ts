import type { ImageKind } from "@services/xove-api-service";
import type { PixelSize } from "@services/image-service";
import type { CropView } from "../types/crop.types";

/** What the API takes, exactly: a square picture, a 3 : 1 banner. */
export const CROP_SIZE: Record<ImageKind, PixelSize> = {
  picture: { width: 512, height: 512 },
  banner: { width: 1500, height: 500 },
};
/** A new image: the whole frame covered, centred. */
export const CROP_START: CropView = { zoom: 1, x: 0, y: 0 };
/** Zoom: from the whole frame covered, up to 4 times that. */
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;
/** One turn of the mouse wheel, or one press of a magnifier: a fifth of the frame. */
export const WHEEL_STEP = 0.2;
export const ZOOM_STEP = 0.01;
/** An arrow key moves the image this many of the frame's pixels; with Shift, ten times. */
export const KEY_STEP = 8;
export const KEY_STEP_BIG = 80;
/** A share, in hundredths, as a place on the overview or the zoom shown. */
export const PERCENT = 100;
/** The overview's drawing: as wide as the tab, and as tall as the sketch's (shown at half). */
export const OVERVIEW_SIZE = { width: 640, height: 192 } as const;
/** Half a length: an image and its frame are centred on each other. */
export const HALF = 0.5;
