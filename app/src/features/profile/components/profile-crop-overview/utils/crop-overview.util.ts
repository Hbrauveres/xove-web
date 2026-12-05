import type { CropRect, PixelSize } from "@services/image-service";
import { HALF, PERCENT } from "../../../constants/crop.constants";
import type { CropView } from "../../../types/crop.types";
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
