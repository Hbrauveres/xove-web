import type { RefObject } from "react";
import type { CropHandle } from "../../../types/crop-handle.types";

export interface ProfileBannerImageProps {
  /** What shows on the cover now: the new crop, the kept picture, or none. */
  picture: string | null;
  /** A chosen file, opened, while it's cropped; null otherwise. */
  image: ImageBitmap | null;
  /** Where the editor's "Use this picture" asks the crop for the kept part. */
  cropper: RefObject<CropHandle | null>;
  /** A file chosen: the editor opens it for its crop. */
  onChoose: (file: File) => void;
  /** The picture taken away: held until the editor's Save. */
  onRemove: () => void;
}
