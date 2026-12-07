import type { ImageKind } from "@services/xove-api-service";
import type { PixelSize } from "@services/image-service";
import type { CropView, StageSize } from "../types/crop.types";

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
/** The overview's drawing: as wide as the tab, and as tall as the sketch's (shown at half). */
export const OVERVIEW_SIZE = { width: 640, height: 192 } as const;
/** The smallest crop the API keeps, on its short side: the zoom stops there. */
export const MIN_CROP_SIDE = 64;
/** How fast the wheel zooms: the zoom is multiplied by e^(−pixels scrolled × this), so a trackpad is smooth too. */
export const WHEEL_RATE = 0.0015;
/** A mouse that scrolls by lines: about this many pixels a line. */
export const LINE_PIXELS = 33;
/**
 * The photo area, drawn at twice its size on the page: the picture's is wider than its circle, so the photo past
 * the kept part shows; the banner's is its cover, all of it kept. `kept` is the kept part's width.
 */
export const STAGE_SIZE: Record<ImageKind, StageSize> = {
  picture: { width: 880, height: 500, kept: 380 },
  banner: { width: 1320, height: 440, kept: 1320 },
};
