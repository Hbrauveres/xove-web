import type { ImageEditor } from "../../../types/image-editor.types";

export interface ProfileBannerImageProps {
  /** The banner's image editor: its photo, where it sits, Recent. */
  editor: ImageEditor;
  /** + : a new one, from a file. */
  onAdd: () => void;
}
