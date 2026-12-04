import styles from "./profile-banner.component.module.css";
import type { ProfileBannerProps } from "./types/profile-banner.types";
import { generatedBanner } from "./utils/generated-banner.util";

/**
 * A banner: a person's image, covering; with none, the one drawn from their colour and code; on a
 * screen with no person (Admin), the ground it's given. In the popup and on a screen it fades out
 * under the words on it.
 */
export function ProfileBanner(props: ProfileBannerProps) {
  const { size, children } = props;
  const background = props.ground !== undefined ? props.ground : generatedBanner(props.code, props.hue);
  return (
    <div className={`${styles.banner} ${styles[size]}`} style={{ background }}>
      {props.banner && <img className={styles.image} src={props.banner} alt="" />}
      {children}
    </div>
  );
}
