import type { CropView } from "../../../types/crop.types";

export interface ProfileCropOverviewProps {
  /** The banner's photo. */
  image: ImageBitmap;
  /** Where it sits on the cover now. */
  view: CropView;
  /** Moved from here: the window dragged, or the overview pressed. */
  onPlace: (view: CropView) => void;
}
