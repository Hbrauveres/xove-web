import { useRef } from "react";
import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { ProfileImageCrop } from "../profile-image-crop";
import { ProfileImageLook } from "../profile-image-look";
import type { CropHandle } from "../../types/crop-handle.types";
import { IMAGE_WORDS } from "../../constants/image-popup.constants";
import { useImagePopup } from "./hooks/use-image-popup.hook";
import type { ProfileImagePopupProps } from "./types/profile-image-popup.types";

/**
 * My picture's or banner's popup, opened from the round button on it: the image large, Choose a
 * new one (the file chooser, then its crop, here) and Remove, which asks first in the popup's foot.
 * Escape goes back one step, as Cancel or Keep: from the crop or the question to the image, then
 * closes; while saving or removing, it does nothing.
 */
export function ProfileImagePopup({ kind, preview, set, onUpload, onRemove, onClose }: ProfileImagePopupProps) {
  const words = IMAGE_WORDS[kind];
  const cropper = useRef<CropHandle>(null);
  const popup = useImagePopup({ kind, onUpload, onRemove, onClose });
  const save = async () => {
    const crop = await cropper.current?.crop();
    if (crop) await popup.save(crop);
  };
  // Escape is a step back, as Cancel or Keep; while saving or removing, it waits.
  const cancel = () => {
    if (popup.busy) return;
    if (popup.step === "look") onClose();
    else popup.back();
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
    <Modal title={words.title} size="md" onCancel={cancel} actions={actions}>
      {popup.step === "crop" && popup.image ? (
        <ProfileImageCrop kind={kind} image={popup.image} ref={cropper} />
      ) : (
        <ProfileImageLook
          kind={kind}
          preview={preview}
          set={set}
          asking={popup.step === "remove"}
          onChoose={(file) => void popup.choose(file)}
          onAsk={popup.ask}
        />
      )}
    </Modal>
  );
}
