import { Icon } from "@shared/components/icon";
import { ADD_ICON, EDITOR_COPY, EDITOR_WORDS } from "../../constants/image-editor.constants";
import styles from "./profile-recent-row.component.module.css";
import type { ProfileRecentRowProps } from "./types/profile-recent-row.types";

/**
 * "Recent": a + for a new one, then the images used last, newest first (pictures as circles, banners as wide
 * rectangles). A click loads one; the one in the editor has a white ring; × (when pointed at) forgets one for good.
 */
export function ProfileRecentRow({ kind, list, shown, onAdd, onPick, onForget }: ProfileRecentRowProps) {
  const words = EDITOR_WORDS[kind];
  return (
    <section className={styles.recent} aria-label={EDITOR_COPY.recent}>
      <span className={styles.label} aria-hidden="true">
        {EDITOR_COPY.recent}
      </span>
      <ul className={styles.row}>
        <li>
          <button type="button" className={`${styles.add} ${styles[kind]}`} aria-label={words.add} onClick={onAdd}>
            <Icon name="plus" size={ADD_ICON} />
          </button>
        </li>
        {list.map((image) => (
          <li key={image.code} className={styles.item}>
            <button
              type="button"
              className={`${styles.thumb} ${styles[kind]}`}
              aria-label={words.use}
              aria-pressed={image.code === shown}
              onClick={() => onPick(image)}
            >
              <img src={image.cut} alt="" />
            </button>
            {!image.inUse && (
              <button
                type="button"
                className={styles.forget}
                aria-label={words.forget}
                onClick={() => onForget(image.code)}
              >
                <Icon name="close" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
