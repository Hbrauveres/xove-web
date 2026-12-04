import { useState } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { ProfileImagePopup } from "../profile-image-popup";
import styles from "./profile-image-control.component.module.css";
import type { ProfileImageControlProps } from "./types/profile-image-control.types";

/**
 * The one round button on my picture or banner, shown when the image is pointed at or the button
 * is focused: it opens the image's popup, where it's changed or removed.
 */
export function ProfileImageControl({ kind, set, preview, onUpload, onRemove }: ProfileImageControlProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton
        variant="round"
        size="m"
        className={styles.button}
        data-image-button=""
        aria-label={kind === "picture" ? "Change your picture" : "Change your banner"}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="image" size={16} />
      </IconButton>
      {open && (
        <ProfileImagePopup
          kind={kind}
          preview={preview}
          set={set}
          onUpload={onUpload}
          onRemove={onRemove}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
