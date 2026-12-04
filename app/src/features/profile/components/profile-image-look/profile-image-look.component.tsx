import { useRef } from "react";
import { IMAGE_TYPES } from "@services/image-service";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { IMAGE_WORDS } from "../profile-image-popup/constants/image-popup.constants";
import styles from "./profile-image-look.component.module.css";
import type { ProfileImageLookProps } from "./types/profile-image-look.types";

/**
 * The image's popup before a file is chosen: the image large, then Choose a new one (the file chooser) and Remove;
 * while asking before removing, the question in their place, over the popup's Keep and Remove.
 */
export function ProfileImageLook({ kind, preview, set, asking, onChoose, onAsk }: ProfileImageLookProps) {
  const words = IMAGE_WORDS[kind];
  const chooser = useRef<HTMLInputElement>(null);
  return (
    <div className={styles.look}>
      <div className={styles[kind]}>{preview}</div>
      {asking ? (
        <div className={styles.question}>
          <strong>{words.question}</strong>
          <p>{words.note}</p>
        </div>
      ) : (
        <div className={styles.acts}>
          <Button variant="soft" onClick={() => chooser.current?.click()}>
            <Icon name="image" size={15} /> {words.choose}
          </Button>
          {set && (
            <Button variant="quiet" className={styles.remove} onClick={onAsk}>
              <Icon name="trash" size={15} /> {words.remove}
            </Button>
          )}
        </div>
      )}
      <input
        ref={chooser}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(",")}
        aria-label={words.chooser}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChoose(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
