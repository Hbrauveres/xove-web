import type { PixelSize } from "@services/image-service";
import type { ImageKind } from "@services/xove-api-service";
import { HALF } from "@shared/constants/math.constants";
import { CROP_SIZE, STAGE_SIZE } from "../constants/crop.constants";
import type { CropView, StageSize } from "../types/crop.types";

/**
 * Where the photo is drawn in its photo area: scaled as the frame is (the kept part is the frame, drawn `kept` wide)
 * and moved with it, around the area's centre.
 */
export function stagePlace(image: PixelSize, frame: PixelSize, stage: StageSize, view: CropView) {
  const shown = stage.kept / frame.width;
  const scale = Math.max(frame.width / image.width, frame.height / image.height) * view.zoom * shown;
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    x: stage.width * HALF + view.x * shown - width * HALF,
    y: stage.height * HALF + view.y * shown - height * HALF,
    width,
    height,
  };
}

/** How many of the frame's pixels one page pixel is, over a photo area shown `shownWidth` wide. */
export function framePerPixel(kind: ImageKind, shownWidth: number): number {
  const stage = STAGE_SIZE[kind];
  return (stage.width / (shownWidth || stage.width)) * (CROP_SIZE[kind].width / stage.kept);
}
