import type { Ref } from "react";
import type { ImageKind } from "@services/xove-api-service";
import type { CropHandle } from "../../../types/crop-handle.types";

export interface ProfileImageCropProps {
  kind: ImageKind;
  /** The chosen file, opened. */
  image: ImageBitmap;
  /** Where the popup's Save asks for the kept part. */
  ref: Ref<CropHandle>;
}
