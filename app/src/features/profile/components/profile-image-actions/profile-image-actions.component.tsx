import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { EDITOR_COPY, EDITOR_WORDS } from "../../constants/image-editor.constants";
import styles from "./profile-image-actions.component.module.css";
import type { ProfileImageActionsProps } from "./types/profile-image-actions.types";

/**
 * An image editor's bottom row: the image's own buttons on the left (Change, and a red trash to remove it), the
 * window's answer on the right (Cancel, then a white Save, greyed until something changed).
 */
export function ProfileImageActions(props: ProfileImageActionsProps) {
  const { kind, onChange, onRemove, onCancel, onSave, canSave, busy } = props;
  const words = EDITOR_WORDS[kind];
  return (
    <div className={styles.actions}>
      <div className={styles.side}>
        {onChange && (
          <Button variant="soft" size="sm" onClick={onChange}>
            <Icon name="image" /> {words.change}
          </Button>
        )}
        {onRemove && (
          <button type="button" className={styles.remove} aria-label={words.remove} onClick={onRemove}>
            <Icon name="trash" />
          </button>
        )}
      </div>
      <div className={styles.side}>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {EDITOR_COPY.cancel}
        </Button>
        <Button variant="light" size="sm" onClick={onSave} disabled={!canSave || busy}>
          {busy ? EDITOR_COPY.saving : EDITOR_COPY.save}
        </Button>
      </div>
    </div>
  );
}
