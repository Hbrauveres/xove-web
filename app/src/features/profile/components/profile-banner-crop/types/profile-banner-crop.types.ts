import type { RefObject } from "react";
import type { CropControls } from "../../../types/crop.types";

export interface ProfileBannerCropProps {
  /** Where the crop draws the kept part. */
  canvas: RefObject<HTMLCanvasElement | null>;
  /** Its view and handlers. */
  crop: CropControls;
}
