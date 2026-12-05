import type { CropView } from "../../../types/crop.types";

export interface ProfileCropOverviewProps {
  /** The chosen file, opened. */
  image: ImageBitmap;
  /** Where it sits on the cover now. */
  view: CropView;
}
