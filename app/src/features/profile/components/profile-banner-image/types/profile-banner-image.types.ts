export interface ProfileBannerImageProps {
  /** What shows on the cover now: the new crop, the kept picture, or none. */
  picture: string | null;
  /** A chosen picture, cropped to 3 : 1: held until the editor's Save. */
  onCrop: (crop: Blob) => void;
  /** The picture taken away: held until the editor's Save. */
  onRemove: () => void;
  /** Whether a chosen picture is being cropped, so the editor waits for it before saving. */
  onCropping: (cropping: boolean) => void;
}
