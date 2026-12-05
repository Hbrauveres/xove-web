import { Icon } from "@shared/components/icon";
import styles from "./lock-button.component.module.css";
import type { LockButtonProps } from "./types/lock-button.types";

/** A small round lock beside the thing it keeps: open, or shut and white when locked. */
export function LockButton({ label, locked, onToggle, disabled, className }: LockButtonProps) {
  return (
    <button
      type="button"
      className={[styles.lock, className].filter(Boolean).join(" ")}
      aria-label={label}
      aria-pressed={locked}
      title={label}
      disabled={disabled}
      onClick={onToggle}
    >
      <Icon name={locked ? "lock" : "unlock"} />
    </button>
  );
}
