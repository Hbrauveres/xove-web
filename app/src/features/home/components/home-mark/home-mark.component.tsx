import { MARK_CORNERS, MARK_DOT, MARK_RING, MARK_STROKE, MARK_VIEW_BOX } from "./constants/home-mark.constants";
import styles from "./home-mark.component.module.css";

/** The mark beside "only on", lit: the record button in its corners, glowing, flickering on its own beat. */
export function HomeMark() {
  const drawing = (
    <>
      {MARK_CORNERS.map((c) => (
        <polyline
          key={c.points}
          points={c.points}
          fill="none"
          className={c.red ? styles.red : styles.lit}
          strokeWidth={MARK_STROKE}
          strokeLinejoin="miter"
          strokeMiterlimit={10}
        />
      ))}
      <circle {...MARK_RING} fill="none" className={styles.lit} strokeWidth={MARK_STROKE} />
      <circle {...MARK_DOT} className={styles.dot} />
    </>
  );
  return (
    <span className={styles.mark} data-effect="mark">
      <span className={styles.halo} aria-hidden="true">
        <svg viewBox={MARK_VIEW_BOX} aria-hidden="true">
          {drawing}
        </svg>
      </span>
      <svg viewBox={MARK_VIEW_BOX} role="img" aria-label="Xovê">
        {drawing}
      </svg>
    </span>
  );
}
