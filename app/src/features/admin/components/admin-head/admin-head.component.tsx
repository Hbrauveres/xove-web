import { Icon } from "@shared/components/icon";
import { ProfileBanner } from "@shared/components/profile-banner";
import { adminCounts } from "./utils/admin-counts.util";
import styles from "./admin-head.component.module.css";
import type { AdminHeadProps } from "./types/admin-head.types";

/**
 * Admin's head, as a profile's: a dark red banner behind it, fading out just under it; on its foot
 * a round shield where a profile has its picture, the title, and how many are waiting and in.
 */
export function AdminHead({ place, waiting, members }: AdminHeadProps) {
  const counted = waiting !== undefined && members !== undefined;
  return (
    <div className={`${styles.top} ${styles[place]}`}>
      <ProfileBanner ground="var(--admin-banner)" size="screen" />
      <div className={styles.id}>
        <span className={styles.badge}>
          <Icon name="shield" size={36} />
        </span>
        <div>
          <h1 className={styles.title}>Admin</h1>
          {counted && <p className={styles.counts}>{adminCounts(waiting, members)}</p>}
        </div>
      </div>
    </div>
  );
}
