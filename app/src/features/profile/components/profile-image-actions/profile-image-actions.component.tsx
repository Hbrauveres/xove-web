import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { ACTION_ICON, EDITOR_COPY, EDITOR_WORDS } from "../../constants/image-editor.constants";
import styles from "./profile-image-actions.component.module.css";
import type { ProfileImageActionsProps } from "./types/profile-image-actions.types";

/**
 * An image editor's bottom row, across the card: the image's own buttons on the left, small rounded squares
 * (the banner's dice on Colours; Change with its picture icon, and a red trash to remove it); the window's answer on the right, taller (Cancel as
 * words alone, then a white Save, greyed until something changed).
 */
export function ProfileImageActions(props: ProfileImageActionsProps) {
  const { kind, lead, onChange, onRemove, onCancel, onSave, canSave, busy } = props;
  const words = EDITOR_WORDS[kind];
  return (
    <div className={styles.actions} data-actions>
      <div className={styles.side}>
        {lead}
        {onChange && (
          <Button variant="soft" size="sm" className={styles.change} onClick={onChange}>
            <Icon name="image" size={ACTION_ICON} /> {words.change}
          </Button>
        )}
        {onRemove && (
          <button type="button" className={styles.remove} aria-label={words.remove} onClick={onRemove}>
            <Icon name="trash" size={ACTION_ICON} />
          </button>
        )}
      </div>
      <div className={styles.side}>
        <Button variant="ghost" className={styles.cancel} onClick={onCancel}>
          {EDITOR_COPY.cancel}
        </Button>
        <Button variant="light" className={styles.save} onClick={onSave} disabled={!canSave || busy}>
          {busy ? EDITOR_COPY.saving : EDITOR_COPY.save}
        </Button>
      </div>
    </div>
  );
}
