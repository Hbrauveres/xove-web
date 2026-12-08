import { Link } from "react-router";
import { Wordmark } from "@shared/components/wordmark";
import type { EntryShellProps } from "./types/entry-shell.types";
import styles from "./entry-shell.component.module.css";

/**
 * A page before the room: the dots drifting under a fade from the top, the header (the mark, its
 * links, Join now), the page, and on a card's page the footer. Everything in it grows in steps with
 * the window (`--entry-zoom`), as the design does.
 */
export function EntryShell({ layout, links, join, children }: EntryShellProps) {
  return (
    <div className={`${styles.shell} ${styles[layout]}`}>
      <div className={styles.dotsBox} aria-hidden="true">
        <div className={styles.dots} data-effect="drift" />
      </div>
      <div className={styles.topFade} aria-hidden="true" />
      <header className={styles.head}>
        <span className={styles.logo}>
          <Wordmark height={26} />
        </span>
        <div className={styles.grow} />
        {links.map((link) =>
          link.to ? (
            <Link key={link.label} to={link.to} className={`${styles.link} ${link.strong ? styles.strong : ""}`}>
              {link.label}
            </Link>
          ) : (
            <span key={link.label} className={styles.link}>
              {link.label}
            </span>
          ),
        )}
        {join && (
          <Link to={join.to} className={styles.join}>
            {join.label}
          </Link>
        )}
      </header>
      {children}
      {layout === "card" && (
        <footer className={styles.foot}>
          Privacy<span className={styles.footPart}>Terms</span>
        </footer>
      )}
    </div>
  );
}
