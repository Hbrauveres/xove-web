import type { CropView } from "../../../types/crop.types";

/** An image being placed on the cover: the overview and the zoom show and change where. */
interface BannerImageCrop {
  image: ImageBitmap;
  view: CropView;
  onZoom: (zoom: number) => void;
}

export interface ProfileBannerImageProps {
  /** What shows on the cover now: the new crop, the kept picture, or none. */
  picture: string | null;
  /** A chosen file while it's placed on the cover; null otherwise. */
  crop: BannerImageCrop | null;
  /** A file chosen: the editor opens it for its crop. */
  onChoose: (file: File) => void;
  /** The picture taken away: held until the editor's Save. */
  onRemove: () => void;
}
