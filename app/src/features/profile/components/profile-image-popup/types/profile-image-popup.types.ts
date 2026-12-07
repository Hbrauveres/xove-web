import type { ReactNode } from "react";
import type { ImageSave } from "../../../types/image-editor.types";

/** What the picture's editor calls: the page's save and removal, and closing it. */
export interface PictureEditorCalls {
  onSave: (save: ImageSave) => Promise<void>;
  onRemove: () => Promise<void>;
  onClose: () => void;
}

export interface ProfileImagePopupProps extends PictureEditorCalls {
  /** What shows with no picture: my initial, large. */
  initial: ReactNode;
}
