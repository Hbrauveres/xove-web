import { useId } from "react";
import styles from "./soft-card.component.module.css";
import type { SoftCardProps } from "./types/soft-card.types";

/**
 * A section in a card set apart by a soft fill, with no border and no dividing lines: its
 * title and, under it, a quiet line saying what it holds; what sits beside the title, its act at
 * the line's end, then what it holds.
 */
export function SoftCard({ title, note, aside, action, children }: SoftCardProps) {
  const heading = useId();
  const described = useId();
  return (
    <section className={styles.card} aria-labelledby={heading} aria-describedby={note ? described : undefined}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <div className={styles.line}>
            <h2 id={heading} className={styles.title}>
              {title}
            </h2>
            {aside}
          </div>
          {note && (
            <p id={described} className={styles.note}>
              {note}
            </p>
          )}
        </div>
        {action && <span className={styles.action}>{action}</span>}
      </div>
      {children}
    </section>
  );
}
