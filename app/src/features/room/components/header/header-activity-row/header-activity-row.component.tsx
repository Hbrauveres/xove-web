import { Icon } from "@shared/components/icon";
import { PersonName } from "@shared/components/person-name";
import { ONLY_THE_NAME } from "@shared/constants/person-name.constants";
import { Tooltip } from "@shared/components/tooltip";
import styles from "./header-activity-row.component.module.css";
import type { HeaderActivityRowProps } from "./types/header-activity-row.types";

/**
 * One event of the activity list: its icon, who (a capped name) and what happened, WATCH, how long
 * ago. A row that does something is a button and carries its name's tooltip, so the keyboard reaches
 * it too; a plain row's name has its own.
 */
export function HeaderActivityRow({ who, what, icon, isStream, ago, unseen, act, press }: HeaderActivityRowProps) {
  // Spaces between the parts: the row's words read apart, as its name says them.
  const inside = (
    <>
      <span className={styles.icon} data-stream={isStream || undefined}>
        <Icon name={icon} size={13} />
      </span>{" "}
      <span className={styles.text}>
        {who && (
          <>
            <PersonName name={who} tip={!press} />{" "}
          </>
        )}
        {what}
      </span>{" "}
      {act && <span className={styles.act}>{act}</span>} <time className={styles.time}>{ago}</time>
    </>
  );
  if (!press)
    return (
      <div className={styles.row} data-unseen={unseen || undefined}>
        {inside}
      </div>
    );
  return (
    <Tooltip text={who ?? undefined} cutOnly={ONLY_THE_NAME}>
      <button
        type="button"
        className={`${styles.row} ${styles.link}`}
        aria-label={press.label}
        data-watching={act === "WATCHING" || undefined}
        data-unseen={unseen || undefined}
        onClick={press.onPress}
      >
        {inside}
      </button>
    </Tooltip>
  );
}
