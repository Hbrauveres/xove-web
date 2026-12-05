import { useCallback, useMemo, useState } from "react";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import type { ImagePopupCalls, ImageStep } from "../types/profile-image-popup.types";
import { failureText } from "../../../utils/failure-text.util";

/**
 * The image's popup: its image and acts, then the chosen file's crop, or asking before removing.
 * Saved or removed, it closes; a refused file or a failed call is said in the toast, and it stays.
 */
export function useImagePopup({ kind, onUpload, onRemove, onClose }: ImagePopupCalls) {
  const [step, setStep] = useState<ImageStep>("look");
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async (act: () => Promise<void>) => {
      setBusy(true);
      try {
        await act();
        onClose();
      } catch (e) {
        toastStore.show(failureText(e));
      } finally {
        setBusy(false);
      }
    },
    [onClose],
  );
  const choose = useCallback(async (file: File) => {
    try {
      setImage(await imageService.open(file));
      setStep("crop");
    } catch (e) {
      toastStore.show(failureText(e));
    }
  }, []);
  const ask = useCallback(() => setStep("remove"), []);
  const back = useCallback(() => setStep("look"), []);
  const save = useCallback((crop: Blob) => run(() => onUpload(kind, crop)), [run, onUpload, kind]);
  const remove = useCallback(() => run(() => onRemove(kind)), [run, onRemove, kind]);
  return useMemo(
    () => ({ step, image, busy, choose, ask, back, save, remove }),
    [step, image, busy, choose, ask, back, save, remove],
  );
}
