import { Icon } from "@shared/components/icon";
import { PersonName } from "@shared/components/person-name";
import { ONLY_THE_NAME } from "@shared/constants/person-name.constants";
import { Tooltip } from "@shared/components/tooltip";
import { HeaderActivityFace } from "../header-activity-face";
import styles from "./header-activity-row.component.module.css";
import { WATCHING_ICON_PX } from "./constants/header-activity-row.constants";
import type { HeaderActivityRowProps } from "./types/header-activity-row.types";

/**
 * One event of the activity list: the person's face with the event on a badge, their name over what
 * happened, and how long ago (or WATCH, or Watching); a red dot while it's new. Every row lights when
 * pointed at. A row that does something is a button and carries its name's tooltip, so the keyboard
 * reaches it too; a plain row's name has its own.
 */
export function HeaderActivityRow({ who, what, icon, face, ago, unseen, act, press }: HeaderActivityRowProps) {
  // Spaces between the parts: the row's words read apart, as its name says them.
  const inside = (
    <>
      {unseen && <span className={styles.dot} data-new-dot aria-hidden="true" />}
      <HeaderActivityFace face={face} icon={icon} />{" "}
      <span className={styles.text}>
        {who && (
          <>
            <span className={styles.who} data-line="who">
              <PersonName name={who} tip={!press} />
            </span>{" "}
          </>
        )}
        <span className={styles.what} data-line="what">
          {what}
        </span>
      </span>{" "}
      {act === "WATCH" && <span className={styles.act}>WATCH</span>}{" "}
      {act === "WATCHING" ? (
        <span className={styles.watching} data-watching-mark>
          <Icon name="eye" size={WATCHING_ICON_PX} /> Watching
        </span>
      ) : (
        <time className={styles.time}>{ago}</time>
      )}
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
