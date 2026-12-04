import { useRef } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { useEscapeCancel } from "./hooks/use-escape-cancel.hook";
import styles from "./profile-piece.component.module.css";
import type { ProfilePieceProps } from "./types/profile-piece.types";

/**
 * One piece of my profile, edited where it is. At rest it shows as anyone sees it, with a pencil
 * when pointed at or focused; the pencil spreads over the whole piece, so a click anywhere on it
 * opens it. Open, its field with a ✓ and a × (at the field's end, or under it); Esc is the ×, and
 * a click elsewhere leaves it open.
 */
export function ProfilePiece(props: ProfilePieceProps) {
  const { label, view, field, open, place, canSave, error, aside, onOpen, onSave, onCancel } = props;
  const box = useRef<HTMLDivElement>(null);
  useEscapeCancel(box, open, onCancel);
  if (!open)
    return (
      <div className={styles.piece}>
        {view}
        <button type="button" className={styles.pen} aria-label={`Edit ${label}`} onClick={onOpen}>
          <Icon name="pencil" size={14} />
        </button>
      </div>
    );
  const acts = (
    <span className={styles.acts}>
      <IconButton
        variant="round"
        size="m"
        className={styles.save}
        aria-label={`Save ${label}`}
        disabled={!canSave}
        onClick={onSave}
      >
        <Icon name="check" size={16} />
      </IconButton>
      <IconButton variant="round" size="m" aria-label="Cancel" onClick={onCancel}>
        <Icon name="close-fine" size={16} />
      </IconButton>
    </span>
  );
  return (
    <div ref={box} className={`${styles.open} ${styles[place]}`}>
      <div className={styles.line}>
        {field}
        {place === "end" && acts}
      </div>
      {place === "foot" && (
        <div className={styles.foot}>
          {aside}
          {acts}
        </div>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
