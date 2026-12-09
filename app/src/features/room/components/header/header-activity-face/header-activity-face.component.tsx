import { Face } from "@shared/components/face";
import { Icon } from "@shared/components/icon";
import styles from "./header-activity-face.component.module.css";
import { BADGE_ICON_PX, ICON_PX, ROW_FACE_PX } from "./constants/header-activity-face.constants";
import type { HeaderActivityFaceProps } from "./types/header-activity-face.types";

/** An activity event's face: who did it, the event on a grey badge on its corner; or the event's icon alone. */
export function HeaderActivityFace({ face, icon }: HeaderActivityFaceProps) {
  if (!face)
    return (
      <span className={styles.icon}>
        <Icon name={icon} size={ICON_PX} />
      </span>
    );
  return (
    <span className={styles.face} data-face>
      <Face name={face.name} hue={face.hue} photo={face.photo} size={ROW_FACE_PX} />
      <span className={styles.badge} data-badge>
        <Icon name={icon} size={BADGE_ICON_PX} />
      </span>
    </span>
  );
}
