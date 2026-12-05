import { useState } from "react";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { failureText } from "../../../utils/failure-text.util";

/** The Image tab's steps: the picture, then a chosen file's crop. A refused file is said in the toast. */
export function useBannerImage(onCropping: (cropping: boolean) => void) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const choose = async (file: File) => {
    try {
      setImage(await imageService.open(file));
      onCropping(true);
    } catch (e) {
      toastStore.show(failureText(e));
    }
  };
  const done = () => {
    setImage(null);
    onCropping(false);
  };
  return { image, choose, done };
}
