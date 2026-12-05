import { useImperativeHandle, useRef } from "react";
import { imageService } from "@services/image-service";
import { CROP_SIZE } from "../../constants/crop.constants";
import { useCropView } from "../../hooks/use-crop-view.hook";
import { ProfileCropZoom } from "../profile-crop-zoom";
import styles from "./profile-image-crop.component.module.css";
import type { ProfileImageCropProps } from "./types/profile-image-crop.types";
import { cropRect } from "../../utils/crop-rect.util";

/**
 * The image's popup while a chosen image is cropped: drag to place it (or the arrow keys), the
 * zoom row or the wheel to zoom; a circle for the picture, a wide 3 : 1 frame for the banner. The popup's Save
 * asks it for the kept part, drawn at the API's exact size.
 */
export function ProfileImageCrop({ kind, image, ref }: ProfileImageCropProps) {
  const size = CROP_SIZE[kind];
  const canvas = useRef<HTMLCanvasElement>(null);
  const crop = useCropView(canvas, image, size);
  useImperativeHandle(ref, () => ({ crop: () => imageService.crop(image, cropRect(image, size, crop.view), size) }), [
    image,
    size,
    crop.view,
  ]);
  return (
    <>
      <div className={styles.stage}>
        <canvas
          ref={canvas}
          className={styles[kind]}
          width={size.width}
          height={size.height}
          tabIndex={0}
          aria-label="Drag to place the image, or use the arrow keys"
          onPointerDown={crop.onPointerDown}
          onPointerMove={crop.onPointerMove}
          onPointerUp={crop.onPointerUp}
          onPointerCancel={crop.onPointerUp}
          onWheel={crop.onWheel}
          onKeyDown={crop.onKeyDown}
        />
      </div>
      <ProfileCropZoom zoom={crop.view.zoom} onZoom={crop.zoom} />
    </>
  );
}
