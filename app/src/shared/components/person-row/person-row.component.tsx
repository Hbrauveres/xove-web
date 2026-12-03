import styles from "./person-row.component.module.css";
import type { PersonRowProps } from "./types/person-row.types";

/**
 * A person in a row: their face, their name and a line under it, and what ends the row. A row that
 * does something is a button, lit like a menu row when pointed at.
 */
export function PersonRow({ face, label, name, line, end, onPick, pickLabel, className }: PersonRowProps) {
  const look = [styles.row, onPick && styles.pick, className].filter(Boolean).join(" ");
  const content = (
    <>
      {face}
      <span className={styles.text}>
        {label && <span className={styles.quiet}>{label}</span>}
        <span className={styles.name}>{name}</span>
        {line && <span className={styles.quiet}>{line}</span>}
      </span>
      {end}
    </>
  );
  if (onPick)
    return (
      <button type="button" className={look} aria-label={pickLabel} onClick={(e) => onPick(e.currentTarget)}>
        {content}
      </button>
    );
  return <div className={look}>{content}</div>;
}
