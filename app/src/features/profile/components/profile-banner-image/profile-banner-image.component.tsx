import { useRef } from "react";
import { IMAGE_TYPES } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { ProfileCropOverview } from "../profile-crop-overview";
import { ProfileCropZoom } from "../profile-crop-zoom";
import styles from "./profile-banner-image.component.module.css";
import { IMAGE_TAB_COPY, IMAGE_TAB_ICON } from "./constants/profile-banner-image.constants";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

/**
 * The banner editor's Image tab. No image: one wide "Choose an image". While one is placed on the cover (the cover is
 * the crop): "Select image" to swap it, the whole image with the kept part outlined, and the zoom. A kept image:
 * change it or remove it. Nothing is saved here: the crop and the removal wait for the editor's Save.
 */
export function ProfileBannerImage({ picture, crop, onChoose, onRemove }: ProfileBannerImageProps) {
  const chooser = useRef<HTMLInputElement>(null);
  const choose = () => chooser.current?.click();
  const chooseButton = (words: string) => (
    <Button variant="soft" className={styles.wide} onClick={choose}>
      <Icon name="image" size={IMAGE_TAB_ICON} /> {words}
    </Button>
  );
  return (
    <div className={styles.image}>
      {crop ? (
        <>
          {chooseButton(IMAGE_TAB_COPY.another)}
          <ProfileCropOverview image={crop.image} view={crop.view} />
          <ProfileCropZoom zoom={crop.view.zoom} onZoom={crop.onZoom} />
        </>
      ) : (
        <>
          {picture ? (
            <div className={styles.pair}>
              <Button variant="soft" className={styles.half} onClick={choose}>
                <Icon name="image" size={IMAGE_TAB_ICON} /> {IMAGE_TAB_COPY.change}
              </Button>
              <Button variant="soft" className={`${styles.half} ${styles.remove}`} onClick={onRemove}>
                <Icon name="trash" size={IMAGE_TAB_ICON} /> {IMAGE_TAB_COPY.remove}
              </Button>
            </div>
          ) : (
            chooseButton(IMAGE_TAB_COPY.choose)
          )}
          <p className={styles.hint}>{IMAGE_TAB_COPY.hint}</p>
        </>
      )}
      <input
        ref={chooser}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(",")}
        aria-label={IMAGE_TAB_COPY.chooser}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChoose(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
