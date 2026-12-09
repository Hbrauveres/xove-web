import type { EntryCardProps } from "./types/entry-card.types";
import styles from "./entry-card.component.module.css";

/** A page before the room's one card, frosted over the dots: Sign in, Create your account, Is this you?. */
export function EntryCard({ label, top, behind, children }: EntryCardProps) {
  return (
    <div className={styles.place}>
      {behind}
      <section className={styles.card} aria-label={label}>
        {top}
        {children}
      </section>
    </div>
  );
}
