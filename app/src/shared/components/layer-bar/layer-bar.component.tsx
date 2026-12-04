import { Icon } from "@shared/components/icon";
import styles from "./layer-bar.component.module.css";
import type { LayerBarProps } from "./types/layer-bar.types";

/** A layer's bar, floating at its top: the back arrow, the screen's name, and Esc said quietly. */
export function LayerBar({ headingId, title, onBack }: LayerBarProps) {
  return (
    <div className={styles.bar}>
      <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
        <Icon name="back" size={18} />
      </button>
      <h2 id={headingId} className={styles.where}>
        {title}
      </h2>
      <kbd className={styles.key}>Esc</kbd>
    </div>
  );
}
