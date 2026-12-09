import { Link } from "react-router";
import { Wordmark } from "@shared/components/wordmark";
import { EntryShell } from "@shared/components/entry-shell";
import { Icon } from "@shared/components/icon";
import { EntryLit } from "../entry-lit";
import { HomePreview } from "../home-preview";
import { HOME_JOIN, HOME_LINKS } from "./constants/home.constants";
import styles from "./home.page.module.css";

/**
 * The front door: Invite only, the headline with its neon LIVE and the mark lit beside it, Join now,
 * and the room under them with its glow moving below its top edge.
 */
export function HomePage() {
  return (
    <EntryShell layout="landing" links={HOME_LINKS} join={HOME_JOIN}>
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.stack}>
            <span className={styles.pill}>
              <Icon name="mail" size={15} />
              Invite only
            </span>
            <h1 className={styles.headline}>
              An easy{" "}
              <span className={styles.sign}>
                <EntryLit beat="live">
                  <span className={styles.neon} data-effect="neon">
                    live
                  </span>
                </EntryLit>
              </span>
              ,<br />
              only on
              <EntryLit beat="mark">
                <span className={styles.mark} data-effect="mark">
                  <span className={styles.halo} aria-hidden="true">
                    <Wordmark variant="entry" />
                  </span>
                  <Wordmark variant="entry" />
                </span>
              </EntryLit>
            </h1>
            <p className={styles.line}>Got an invite? Start streaming now!</p>
            <Link to={HOME_JOIN.to} className={styles.join}>
              Join now
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </main>
        <div className={`${styles.glow} ${styles.glow1}`} data-effect="glow" aria-hidden="true" />
        <div className={`${styles.glow} ${styles.glow2}`} data-effect="glow" aria-hidden="true" />
        <div className={`${styles.glow} ${styles.glow3}`} data-effect="glow" aria-hidden="true" />
        <HomePreview />
      </div>
    </EntryShell>
  );
}
