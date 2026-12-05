import styles from "./profile-banner-crop.component.module.css";
import { BANNER_CROP_COPY, BANNER_CROP_SIZE } from "./constants/profile-banner-crop.constants";
import type { ProfileBannerCropProps } from "./types/profile-banner-crop.types";

/**
 * The banner editor's cover while an image is cropped: the cover is the crop. What it shows is what's kept, drawn
 * at the API's size; drag it (or the arrow keys) to place it, the wheel to zoom. A hint says so, until it's held.
 */
export function ProfileBannerCrop({ canvas, crop }: ProfileBannerCropProps) {
  return (
    <>
      <canvas
        ref={canvas}
        className={styles.crop}
        width={BANNER_CROP_SIZE.width}
        height={BANNER_CROP_SIZE.height}
        tabIndex={0}
        aria-label={BANNER_CROP_COPY.label}
        onPointerDown={crop.onPointerDown}
        onPointerMove={crop.onPointerMove}
        onPointerUp={crop.onPointerUp}
        onPointerCancel={crop.onPointerUp}
        onWheel={crop.onWheel}
        onKeyDown={crop.onKeyDown}
      />
      <span className={styles.hint} aria-hidden="true">
        {BANNER_CROP_COPY.hint}
      </span>
    </>
  );
}
