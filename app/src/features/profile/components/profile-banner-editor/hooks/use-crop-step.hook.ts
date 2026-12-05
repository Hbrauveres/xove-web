import { useRef, useState } from "react";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { CROP_SIZE } from "../../../constants/crop.constants";
import { useCropView } from "../../../hooks/use-crop-view.hook";
import { cropRect } from "../../../utils/crop-rect.util";
import { failureText } from "../../../utils/failure-text.util";

/**
 * The Image tab's crop step: a chosen file opened (a refused one said in the toast) and placed right on the cover,
 * then kept with "Use this image" (drawn at the API's size) or dropped with Cancel, both going back to the tab.
 */
export function useCropStep(onCrop: (crop: Blob) => void) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = CROP_SIZE.banner;
  const crop = useCropView(canvas, image, size);
  const choose = async (file: File) => {
    try {
      setImage(await imageService.open(file));
    } catch (e) {
      toastStore.show(failureText(e));
    }
  };
  const back = () => setImage(null);
  const use = async () => {
    if (image) onCrop(await imageService.crop(image, cropRect(image, size, crop.view), size));
    back();
  };
  /** What the Image tab shows of it: the image, where it sits, and its zoom. */
  const placing = image && { image, view: crop.view, onZoom: crop.zoom };
  return { image, canvas, crop, placing, choose, back, use };
}
