import { useRef } from "react";
import { IMAGE_TYPES } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { Modal } from "@shared/components/modal";
import { ProfileImageCrop } from "../profile-image-crop";
import type { CropHandle } from "../profile-image-crop/types/crop.types";
import { IMAGE_WORDS } from "./constants/image-popup.constants";
import { useImagePopup } from "./hooks/use-image-popup.hook";
import styles from "./profile-image-popup.component.module.css";
import type { ProfileImagePopupProps } from "./types/profile-image-popup.types";

/**
 * My picture's or banner's popup, opened from the round button on it: the image large, Choose a
 * new one (the file chooser, then its crop, here) and Remove, which asks first in the popup's foot.
 */
export function ProfileImagePopup({ kind, preview, set, onUpload, onRemove, onClose }: ProfileImagePopupProps) {
  const words = IMAGE_WORDS[kind];
  const chooser = useRef<HTMLInputElement>(null);
  const cropper = useRef<CropHandle>(null);
  const popup = useImagePopup({ kind, onUpload, onRemove, onClose });
  const save = async () => {
    const crop = await cropper.current?.crop();
    if (crop) await popup.save(crop);
  };
  const actions = {
    look: (
      <Button variant="ghost" onClick={onClose}>
        Close
      </Button>
    ),
    crop: (
      <>
        <Button variant="ghost" onClick={popup.back}>
          Cancel
        </Button>
        <Button onClick={() => void save()} disabled={popup.busy}>
          {popup.busy ? "Saving…" : "Save"}
        </Button>
      </>
    ),
    remove: (
      <>
        <Button variant="ghost" onClick={popup.back}>
          Keep
        </Button>
        <Button variant="danger" onClick={() => void popup.remove()} disabled={popup.busy}>
          Remove
        </Button>
      </>
    ),
  }[popup.step];
  return (
    <Modal title={words.title} size="md" onCancel={onClose} actions={actions}>
      {popup.step === "crop" && popup.image ? (
        <ProfileImageCrop kind={kind} image={popup.image} ref={cropper} />
      ) : (
        <div className={styles.look}>
          <div className={styles[kind]}>{preview}</div>
          {popup.step === "look" ? (
            <div className={styles.acts}>
              <Button variant="soft" onClick={() => chooser.current?.click()}>
                <Icon name="image" size={15} /> {words.choose}
              </Button>
              {set && (
                <Button variant="quiet" className={styles.remove} onClick={popup.ask}>
                  <Icon name="trash" size={15} /> {words.remove}
                </Button>
              )}
            </div>
          ) : (
            <div className={styles.question}>
              <strong>{words.question}</strong>
              <p>{words.note}</p>
            </div>
          )}
        </div>
      )}
      <input
        ref={chooser}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(",")}
        aria-label={words.chooser}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void popup.choose(file);
          e.target.value = "";
        }}
      />
    </Modal>
  );
}
