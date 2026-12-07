import { Icon } from "@shared/components/icon";
import { PersonName } from "@shared/components/person-name";
import { shortAgo } from "@shared/utils/time-ago.util";
import { ACTIVITY_TICK_MS } from "../../../constants/activity.constants";
import { useNow } from "@shared/hooks/use-now.hook";
import { personName } from "../../../utils/person-name.util";
import styles from "./header-activity-list.component.module.css";
import type { HeaderActivityListProps } from "./types/header-activity-list.types";
import { activityIconOf } from "./utils/activity-icon.util";
import { activityRow } from "./utils/activity-row.util";
import { rowLabel } from "./utils/row-label.util";

/**
 * Everything that happened in the room, newest first. An event about a stream that's still live is
 * a button: WATCH puts it on the stage, WATCHING marks the one there.
 */
export function HeaderActivityList({
  events,
  people,
  meId,
  unseen,
  isLive,
  watching,
  onWatch,
  onOpenMyProfile,
}: HeaderActivityListProps) {
  const now = useNow(ACTIVITY_TICK_MS);
  const nameOf = (id: string) => personName(people, id);

  return (
    <ul className={styles.list}>
      {[...events].reverse().map((e) => {
        const row = activityRow(e, { nameOf, meId, isLive, watching });
        const ago = shortAgo(e.at, now);
        // Spaces between the parts: the row's words read apart, as its name says them.
        const inside = (
          <>
            <span className={styles.icon} data-stream={row.isStream || undefined}>
              <Icon name={activityIconOf(e)} size={13} />
            </span>{" "}
            <span className={styles.text}>
              {row.who && (
                <>
                  <PersonName name={row.who} />{" "}
                </>
              )}
              {row.what}
            </span>{" "}
            {row.watchable && <span className={styles.act}>{row.watched ? "WATCHING" : "WATCH"}</span>}{" "}
            <time className={styles.time}>{ago}</time>
          </>
        );
        const unseenMark = unseen.has(e.id) || undefined;
        const press = row.watchable ? () => onWatch(e.actorId, row.kind) : onOpenMyProfile;
        return (
          <li key={e.id}>
            {row.watchable || row.opensProfile ? (
              <button
                type="button"
                className={`${styles.row} ${styles.link}`}
                aria-label={rowLabel(row, ago)}
                data-watching={row.watched || undefined}
                data-unseen={unseenMark}
                onClick={press}
              >
                {inside}
              </button>
            ) : (
              <div className={styles.row} data-unseen={unseenMark}>
                {inside}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
