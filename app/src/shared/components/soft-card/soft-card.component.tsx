import { useId } from "react";
import styles from "./soft-card.component.module.css";
import type { SoftCardProps } from "./types/soft-card.types";

/**
 * A section in a card set apart by a soft fill, with no border and no dividing lines: its
 * title, what sits beside it, its act at the line's end, then what it holds.
 */
export function SoftCard({ title, aside, action, children }: SoftCardProps) {
  const heading = useId();
  return (
    <section className={styles.card} aria-labelledby={heading}>
      <div className={styles.head}>
        <h2 id={heading} className={styles.title}>
          {title}
        </h2>
        {aside}
        {action && <span className={styles.action}>{action}</span>}
      </div>
      {children}
    </section>
  );
}
