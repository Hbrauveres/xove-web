import { useRef } from "react";
import { ControlLabel } from "@shared/components/control-label";
import { Icon } from "@shared/components/icon";
import { ProfileRemoveAll } from "@shared/components/profile-remove-all";
import { useHangPast } from "./hooks/use-hang-past.hook";
import styles from "./profile-previous-names.component.module.css";
import type { ProfilePreviousNamesProps } from "./types/profile-previous-names.types";

/** Someone's previous names, newest first; on my own, each with an × and "Remove all", which asks first. */
export function ProfilePreviousNames({
  from,
  previousNames,
  hiddenNames,
  onRemove,
  onRemoveAll,
}: ProfilePreviousNamesProps) {
  const panel = useRef<HTMLElement>(null);
  useHangPast(panel, from);
  return (
    <section ref={panel} className={styles.list} aria-label="Previous names">
      <ControlLabel className={styles.label}>Previous names</ControlLabel>
      <ul>
        {previousNames.map((previous) => (
          <li key={previous} className={styles.row}>
            <span>{previous}</span>
            {onRemove && (
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${previous}`}
                onClick={() => onRemove(previous)}
              >
                <Icon name="close-fine" />
              </button>
            )}
          </li>
        ))}
        {hiddenNames.map((hidden) => (
          <li key={`hidden-${hidden}`} className={`${styles.row} ${styles.hidden}`}>
            <span>{hidden}</span>
            <span className={styles.note}>hidden</span>
          </li>
        ))}
      </ul>
      {onRemoveAll && previousNames.length > 1 && <ProfileRemoveAll onRemoveAll={onRemoveAll} />}
    </section>
  );
}
