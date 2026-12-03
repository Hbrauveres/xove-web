import { Button } from "@shared/components/button";
import { Wordmark } from "@shared/components/wordmark";
import { MARK_BAR_PX } from "@shared/constants/mark.constants";
import styles from "./page-bar.component.module.css";
import type { PageBarProps } from "./types/page-bar.types";

/** A page's bar outside the room: the mark with the page's word beside it, and the way back to the room. */
export function PageBar({ section }: PageBarProps) {
  return (
    <header className={styles.header}>
      <span className={styles.brand}>
        <Wordmark height={MARK_BAR_PX} /> <span className={styles.section}>{section}</span>
      </span>
      <Button variant="quiet" to="/room">
        Back to the room
      </Button>
    </header>
  );
}
