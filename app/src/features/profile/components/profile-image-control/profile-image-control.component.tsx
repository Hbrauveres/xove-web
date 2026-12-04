import { useRef, useState } from "react";
import { IMAGE_TYPES, imageService } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { toastStore } from "@shared/stores/toast-store";
import { IMAGE_FAILED } from "../../constants/profile-words.constants";
import { ProfileImageCrop } from "../profile-image-crop";
import styles from "./profile-image-control.component.module.css";
import type { ProfileImageControlProps } from "./types/profile-image-control.types";

/**
 * A picture's or a banner's buttons in edit mode: Change opens the file chooser, then the crop, and
 * saves the crop at once; Remove goes back to the person's hue. A refused file or upload is said in
 * the toast.
 */
export function ProfileImageControl({ kind, set, onUpload, onRemove }: ProfileImageControlProps) {
  const chooser = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [busy, setBusy] = useState(false);
  const what = kind === "picture" ? "picture" : "banner";
  const run = async (act: () => Promise<void>) => {
    setBusy(true);
    try {
      await act();
      setImage(null);
    } catch (e) {
      toastStore.show(e instanceof Error && e.message ? e.message : IMAGE_FAILED);
    } finally {
      setBusy(false);
    }
  };
  const choose = async (file: File | undefined) => {
    if (!file) return;
    try {
      setImage(await imageService.open(file));
    } catch (e) {
      toastStore.show(e instanceof Error ? e.message : IMAGE_FAILED);
    }
  };
  return (
    <span className={styles.buttons}>
      <Button size="sm" variant="ghost" onClick={() => chooser.current?.click()} disabled={busy}>
        <Icon name="image" size={16} /> Change {what}
      </Button>
      {set && (
        <Button size="sm" variant="ghost" onClick={() => void run(() => onRemove(kind))} disabled={busy}>
          Remove {what}
        </Button>
      )}
      <input
        ref={chooser}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(",")}
        aria-label={`Choose a ${what}`}
        onChange={(e) => {
          void choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {image && (
        <ProfileImageCrop
          kind={kind}
          image={image}
          busy={busy}
          onCancel={() => setImage(null)}
          onSave={(crop) => void run(() => onUpload(kind, crop))}
        />
      )}
    </span>
  );
}
