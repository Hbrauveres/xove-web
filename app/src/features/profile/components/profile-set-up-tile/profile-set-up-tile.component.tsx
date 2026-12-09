import styles from "./profile-set-up-tile.component.module.css";
import type { ProfileSetUpTileProps } from "./types/profile-set-up-tile.types";

/**
 * A tile in Set up your profile: the picture's or the banner's small preview, its name and what
 * it holds now; pressing it opens its editor in the card's place. Dashed until it's set, then solid.
 */
export function ProfileSetUpTile({ kind, label, words, set, thumb, onOpen }: ProfileSetUpTileProps) {
  return (
    <button type="button" className={styles.tile} data-tile={kind} data-set={set || undefined} onClick={onOpen}>
      <span className={styles.thumb} data-kind={kind}>
        {thumb}
      </span>
      <b className={styles.label}>{label}</b>
      <span className={styles.words}>{words}</span>
    </button>
  );
}
