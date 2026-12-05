import { useRef } from "react";
import { IMAGE_TYPES } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import type { CropHandle } from "../../types/crop-handle.types";
import { ProfileImageCrop } from "../profile-image-crop";
import styles from "./profile-banner-image.component.module.css";
import { IMAGE_TAB_COPY } from "./constants/profile-banner-image.constants";
import { useBannerImage } from "./hooks/use-banner-image.hook";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

/**
 * The banner editor's Image tab: choose a picture, crop it to 3 : 1 (today's crop), change it or remove it. Nothing
 * is saved here: the crop and the removal wait for the editor's Save, and its Cancel forgets them.
 */
export function ProfileBannerImage({ picture, onCrop, onRemove, onCropping }: ProfileBannerImageProps) {
  const chooser = useRef<HTMLInputElement>(null);
  const cropper = useRef<CropHandle>(null);
  const { image, choose, done } = useBannerImage(onCropping);
  const use = async () => {
    const crop = await cropper.current?.crop();
    if (crop) onCrop(crop);
    done();
  };
  return (
    <div className={styles.image}>
      {image ? (
        <>
          <ProfileImageCrop kind="banner" image={image} ref={cropper} />
          <div className={styles.acts}>
            <Button variant="ghost" onClick={done}>
              {IMAGE_TAB_COPY.cancel}
            </Button>
            <Button onClick={() => void use()}>{IMAGE_TAB_COPY.use}</Button>
          </div>
        </>
      ) : (
        <>
          <div className={styles.acts}>
            <Button variant="soft" onClick={() => chooser.current?.click()}>
              <Icon name="image" size={15} /> {picture ? IMAGE_TAB_COPY.change : IMAGE_TAB_COPY.choose}
            </Button>
            {picture && (
              <Button variant="quiet" onClick={onRemove}>
                <Icon name="trash" size={15} /> {IMAGE_TAB_COPY.remove}
              </Button>
            )}
          </div>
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
          if (file) void choose(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
