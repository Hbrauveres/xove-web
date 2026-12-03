import type { ImageKind } from "@services/xove-api-service";

export interface ProfileImageCropProps {
  kind: ImageKind;
  /** The chosen file, opened. */
  image: ImageBitmap;
  onCancel: () => void;
  /** The kept part, drawn at the API's exact size. */
  onSave: (crop: Blob) => void;
  /** The crop is on its way: Save waits. */
  busy: boolean;
}
