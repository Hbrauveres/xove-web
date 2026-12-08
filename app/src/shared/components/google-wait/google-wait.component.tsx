import { GoogleMark } from "../google-mark";
import type { GoogleWaitProps } from "./types/google-wait.types";
import styles from "./google-wait.component.module.css";

/** While Google's window is open: the page dims under a small card saying where to finish. */
export function GoogleWait({ onShow, onCancel }: GoogleWaitProps) {
  return (
    <>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.place}>
        <section className={styles.card} role="dialog" aria-label="Waiting for Google">
          <span className={styles.ring}>
            <GoogleMark size={22} />
          </span>
          <b className={styles.title}>Finish signing in in Google&apos;s window</b>
          <span className={styles.line}>Pick your account there. Xovê carries on by itself.</span>
          <button type="button" className={styles.show} onClick={onShow}>
            Show Google&apos;s window
          </button>
          <button type="button" className={styles.cancel} onClick={onCancel}>
            Cancel
          </button>
        </section>
      </div>
    </>
  );
}
