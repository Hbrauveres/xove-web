import type { ImageKind } from "@services/xove-api-service";

export interface ProfileImageControlProps {
  kind: ImageKind;
  /** Whether one is set: then it can be removed. */
  set: boolean;
  /** The crop, saved right away (not by the page's Save). */
  onUpload: (kind: ImageKind, crop: Blob) => Promise<void>;
  onRemove: (kind: ImageKind) => Promise<void>;
}
