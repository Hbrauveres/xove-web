import { useState } from "react";
import { imageService } from "@services/image-service";
import type { ImageKind } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { IMAGE_FAILED } from "../../../constants/profile-words.constants";
import type { ImageStep } from "../types/profile-image-popup.types";

interface ImagePopupCalls {
  kind: ImageKind;
  onUpload: (kind: ImageKind, crop: Blob) => Promise<void>;
  onRemove: (kind: ImageKind) => Promise<void>;
  onClose: () => void;
}

const said = (e: unknown) => toastStore.show(e instanceof Error && e.message ? e.message : IMAGE_FAILED);

/**
 * The image's popup: its image and acts, then the chosen file's crop, or asking before removing.
 * Saved or removed, it closes; a refused file or a failed call is said in the toast, and it stays.
 */
export function useImagePopup({ kind, onUpload, onRemove, onClose }: ImagePopupCalls) {
  const [step, setStep] = useState<ImageStep>("look");
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (act: () => Promise<void>) => {
    setBusy(true);
    try {
      await act();
      onClose();
    } catch (e) {
      said(e);
    } finally {
      setBusy(false);
    }
  };
  const choose = async (file: File) => {
    try {
      setImage(await imageService.open(file));
      setStep("crop");
    } catch (e) {
      said(e);
    }
  };
  return {
    step,
    image,
    busy,
    choose,
    ask: () => setStep("remove"),
    back: () => setStep("look"),
    save: (crop: Blob) => run(() => onUpload(kind, crop)),
    remove: () => run(() => onRemove(kind)),
  };
}
