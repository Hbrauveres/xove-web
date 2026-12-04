import type { ReactNode } from "react";
import type { ImageKind } from "@services/xove-api-service";

export interface ProfileImageLookProps {
  kind: ImageKind;
  preview: ReactNode;
  /** One was chosen: Remove is offered. */
  set: boolean;
  /** Asking before removing: the question shows under the image, instead of the acts. */
  asking: boolean;
  /** A file was chosen in the file chooser. */
  onChoose: (file: File) => void;
  onAsk: () => void;
}
