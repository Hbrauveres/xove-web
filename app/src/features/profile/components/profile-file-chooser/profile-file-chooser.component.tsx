import { IMAGE_TYPES } from "@services/image-service";
import type { ProfileFileChooserProps } from "./types/profile-file-chooser.types";

/** The browser's file chooser for an image, hidden: a button opens it (Change, +, the initial). */
export function ProfileFileChooser({ label, onChoose, ref }: ProfileFileChooserProps) {
  return (
    <input
      ref={ref}
      type="file"
      hidden
      accept={IMAGE_TYPES.join(",")}
      aria-label={label}
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onChoose(file);
        e.target.value = "";
      }}
    />
  );
}
