import { useId, useRef } from "react";
import { imageService } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { Slider } from "@shared/components/slider";
import { CROP_SIZE, ZOOM_MAX, ZOOM_STEP } from "./constants/crop.constants";
import { useCropView } from "./hooks/use-crop-view.hook";
import styles from "./profile-image-crop.component.module.css";
import type { ProfileImageCropProps } from "./types/profile-image-crop.types";
import { cropRect } from "./utils/crop-rect.util";

/**
 * Cropping a chosen image: drag to place it (or the arrow keys), the slider to zoom; a circle for
 * the picture, a wide 3 : 1 frame for the banner. Save draws the kept part at the API's exact size.
 */
export function ProfileImageCrop({ kind, image, onCancel, onSave, busy }: ProfileImageCropProps) {
  const size = CROP_SIZE[kind];
  const canvas = useRef<HTMLCanvasElement>(null);
  const zoomId = useId();
  const crop = useCropView(canvas, image, size);
  const save = async () => onSave(await imageService.crop(image, cropRect(image, size, crop.view), size));
  return (
    <Modal
      title={kind === "picture" ? "Your picture" : "Your banner"}
      onCancel={onCancel}
      actions={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => void save()} disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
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
          onKeyDown={crop.onKeyDown}
        />
      </div>
      <div className={styles.zoom}>
        <label htmlFor={zoomId}>Zoom</label>
        <Slider
          id={zoomId}
          min={1}
          max={ZOOM_MAX}
          step={ZOOM_STEP}
          value={crop.view.zoom}
          onChange={(e) => crop.zoom(Number(e.target.value))}
        />
      </div>
    </Modal>
  );
}
