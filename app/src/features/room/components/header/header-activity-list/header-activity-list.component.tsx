import { shortAgo } from "@shared/utils/time-ago.util";
import { ACTIVITY_TICK_MS } from "../../../constants/activity.constants";
import { useNow } from "@shared/hooks/use-now.hook";
import { personName } from "../../../utils/person-name.util";
import styles from "./header-activity-list.component.module.css";
import { HeaderActivityRow } from "../header-activity-row";
import type { HeaderActivityListProps } from "./types/header-activity-list.types";
import { activityIconOf } from "./utils/activity-icon.util";
import { activityRow } from "./utils/activity-row.util";
import { rowFace } from "./utils/row-face.util";
import { rowLabel } from "./utils/row-label.util";

/**
 * Everything that happened in the room, newest first, each with the face of who did it. An event about
 * a stream that's still live is a button: WATCH puts it on the stage, Watching marks the one there.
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
  // Nothing yet: a quiet line, never an empty strip.
  if (events.length === 0) return <p className={styles.empty}>No notifications yet.</p>;

  return (
    <ul className={styles.list}>
      {[...events].reverse().map((e) => {
        const row = activityRow(e, { nameOf, meId, isLive, watching });
        const ago = shortAgo(e.at, now);
        const press = row.watchable ? () => onWatch(e.actorId, row.kind) : onOpenMyProfile;
        return (
          <li key={e.id}>
            <HeaderActivityRow
              who={row.who}
              what={row.what}
              icon={activityIconOf(e)}
              face={rowFace(row.personId, people)}
              ago={ago}
              unseen={unseen.has(e.id)}
              act={row.watchable ? (row.watched ? "WATCHING" : "WATCH") : null}
              press={row.watchable || row.opensProfile ? { label: rowLabel(row, ago), onPress: press } : undefined}
            />
          </li>
        );
      })}
    </ul>
  );
}
