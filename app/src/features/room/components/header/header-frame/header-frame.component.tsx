import { MARK_BAR_PX } from "@shared/constants/mark.constants";
import { Wordmark } from "@shared/components/wordmark";
import { HeaderSearch } from "../header-search";
import styles from "./header-frame.component.module.css";
import type { HeaderFrameProps } from "./types/header-frame.types";

/**
 * The header's frame, in the room or on a screen alone: the logo at the left, the search always open
 * in the middle, and the buttons it's given at the right.
 */
export function HeaderFrame({ alone = false, children }: HeaderFrameProps) {
  return (
    <header className={alone ? `${styles.header} ${styles.alone}` : styles.header}>
      <span className={styles.logo}>
        <Wordmark height={MARK_BAR_PX} />
      </span>
      <HeaderSearch />
      <div className={styles.right}>{children}</div>
    </header>
  );
}
