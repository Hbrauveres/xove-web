import type { ReactNode } from "react";
import type { EditorPlace } from "../../../types/editor-place.types";
import type { ImageSave } from "../../../types/image-editor.types";

/** What the picture's editor calls: the page's save and removal, and closing it. */
export interface PictureEditorCalls {
  onSave: (save: ImageSave) => Promise<void>;
  onRemove: () => Promise<void>;
  onClose: () => void;
}

export interface ProfilePictureEditorProps extends PictureEditorCalls {
  /** What shows with no picture: my initial, large. */
  initial: ReactNode;
  /** Where it opens: in Set up your profile's place, or over the profile. */
  place: EditorPlace;
  /** My banner, drawn along the card's top, behind the picture. */
  banner: ReactNode;
}
