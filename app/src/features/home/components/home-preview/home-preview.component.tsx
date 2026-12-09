import styles from "./home-preview.component.module.css";

/**
 * A still picture of the room under the landing page's headline: the people (one live, one talking),
 * Marina's screen live on the stage with its glow, and the chat. Only seen: its name says what it is.
 */
export function HomePreview() {
  return (
    <section className={styles.preview} aria-label="Xovê's room">
      <div className={styles.inside} aria-hidden="true">
        <div className={styles.rail} />
        <div className={styles.people}>
          <div className={styles.person}>
            <span className={styles.face}>MA</span>
            <span className={styles.bar} />
            <span className={`${styles.chip} ${styles.small}`}>Live</span>
          </div>
          <div className={styles.person}>
            <span className={`${styles.face} ${styles.talking}`}>RA</span>
            <span className={styles.bar} />
          </div>
          <div className={styles.person}>
            <span className={styles.face}>AN</span>
            <span className={styles.bar} />
          </div>
        </div>
        <div className={styles.middle}>
          <div className={styles.toolbar}>
            <span className={styles.title} />
            <div className={styles.grow} />
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.dot} />
          </div>
          <div className={styles.stage}>
            Marina&apos;s screen
            <span className={`${styles.chip} ${styles.onStage}`}>Live</span>
          </div>
        </div>
        <div className={styles.chat}>
          <span className={styles.message}>
            <b className={styles.name1}>Ana</b> <span className={styles.said}>that boss fight</span>
          </span>
          <span className={styles.message}>
            <b className={styles.name2}>João</b> <span className={styles.said}>left door!</span>
          </span>
          <span className={styles.message}>
            <b className={styles.name4}>Henrique</b> <span className={styles.said}>going live</span>
          </span>
        </div>
      </div>
    </section>
  );
}
