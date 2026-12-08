import { MARK_CORNERS, MARK_DOT, MARK_RING, MARK_STROKE, MARK_VIEW_BOX } from "./constants/entry-mark.constants";
import type { EntryMarkProps } from "./types/entry-mark.types";
import styles from "./entry-mark.component.module.css";

/**
 * The mark as the pages before the room draw it: the record button in its corners. Lit, it glows
 * and flickers on its own beat, with a blurred copy behind it.
 */
export function EntryMark({ lit = false }: EntryMarkProps) {
  const drawing = (
    <>
      {MARK_CORNERS.map((c) => (
        <polyline
          key={c.points}
          points={c.points}
          fill="none"
          className={c.red ? styles.red : styles.line}
          strokeWidth={MARK_STROKE}
          strokeLinejoin="miter"
          strokeMiterlimit={10}
        />
      ))}
      <circle {...MARK_RING} fill="none" className={styles.line} strokeWidth={MARK_STROKE} />
      <circle {...MARK_DOT} className={styles.dot} />
    </>
  );
  return (
    <span className={`${styles.mark} ${lit ? styles.lit : styles.plain}`} data-effect={lit ? "mark" : undefined}>
      {lit && (
        <span className={styles.halo} aria-hidden="true">
          <svg viewBox={MARK_VIEW_BOX} aria-hidden="true">
            {drawing}
          </svg>
        </span>
      )}
      <svg viewBox={MARK_VIEW_BOX} role="img" aria-label="Xovê">
        {drawing}
      </svg>
    </span>
  );
}
