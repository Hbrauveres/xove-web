import { Icon } from "@shared/components/icon";
import styles from "./switch.component.module.css";
import type { SwitchProps } from "./types/switch.types";

/** A setting turned on and off, with its words beside it: one line; in a menu, its icon first. */
export function Switch({ label, checked, onToggle, unavailable, icon, className, ref, ...row }: SwitchProps) {
  const look = [styles.row, icon && styles.menu, className].filter(Boolean).join(" ");
  return (
    <label ref={ref} className={look} {...row}>
      {icon && <Icon name={icon} />}
      <span className={styles.words}>{label}</span>
      <button
        type="button"
        role="switch"
        className={styles.switch}
        aria-label={label}
        aria-checked={checked}
        aria-disabled={unavailable || undefined}
        onClick={onToggle}
      >
        <i />
      </button>
    </label>
  );
}
