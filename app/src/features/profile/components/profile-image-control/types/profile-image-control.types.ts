import type { ReactNode } from "react";
import type { ImageKind } from "@services/xove-api-service";

export interface ProfileImageControlProps {
  kind: ImageKind;
  /** Whether one was chosen: then it can be removed. */
  set: boolean;
  /** The image as it shows now, drawn large in its popup. */
  preview: ReactNode;
  /** The crop, saved right away. */
  onUpload: (kind: ImageKind, crop: Blob) => Promise<void>;
  onRemove: (kind: ImageKind) => Promise<void>;
}
