import { useState } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import styles from "./profile-image-control.component.module.css";
import type { ProfileImageControlProps } from "./types/profile-image-control.types";

/**
 * The one round button on my picture or banner, shown when the image is pointed at or the button
 * is focused: it opens the image's window (the picture's popup, the banner editor).
 */
export function ProfileImageControl({ label, window }: ProfileImageControlProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton
        variant="round"
        size="m"
        className={styles.button}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="image" size={16} />
      </IconButton>
      {open && window(() => setOpen(false))}
    </>
  );
}
