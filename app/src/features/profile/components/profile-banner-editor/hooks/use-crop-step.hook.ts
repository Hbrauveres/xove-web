import { useRef, useState } from "react";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import type { CropHandle } from "../../../types/crop-handle.types";
import { failureText } from "../../../utils/failure-text.util";

/**
 * The Image tab's crop step: a chosen file opened for its crop (a refused one said in the toast), then kept with
 * "Use this picture" or dropped with Cancel, both going back to the tab.
 */
export function useCropStep(onCrop: (crop: Blob) => void) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const cropper = useRef<CropHandle>(null);
  const choose = async (file: File) => {
    try {
      setImage(await imageService.open(file));
    } catch (e) {
      toastStore.show(failureText(e));
    }
  };
  const back = () => setImage(null);
  const use = async () => {
    const crop = await cropper.current?.crop();
    if (crop) onCrop(crop);
    back();
  };
  return { image, cropper, choose, back, use };
}
