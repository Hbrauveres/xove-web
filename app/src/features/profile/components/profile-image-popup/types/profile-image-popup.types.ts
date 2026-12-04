import type { ReactNode } from "react";
import type { ImageKind } from "@services/xove-api-service";

/** Where the popup is: the image and its acts, the chosen file's crop, or asking before removing. */
export type ImageStep = "look" | "crop" | "remove";

export interface ProfileImagePopupProps {
  kind: ImageKind;
  /** The image as it shows now, drawn large. */
  preview: ReactNode;
  /** One was chosen: Remove is offered. */
  set: boolean;
  onUpload: (kind: ImageKind, crop: Blob) => Promise<void>;
  onRemove: (kind: ImageKind) => Promise<void>;
  onClose: () => void;
}
