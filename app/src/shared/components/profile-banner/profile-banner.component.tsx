import { bannerLook } from "@shared/utils/banner-look.util";
import styles from "./profile-banner.component.module.css";
import type { ProfileBannerProps } from "./types/profile-banner.types";

/**
 * A banner: a person's picture, covering, or their colours (saved, or drawn from their code), as one still
 * background; on a screen with no person (Admin), the ground it's given. In the popup and on a screen it fades
 * out under the words on it.
 */
export function ProfileBanner(props: ProfileBannerProps) {
  const { size, children } = props;
  const look = props.ground !== undefined ? { image: null, paint: props.ground } : bannerLook(props);
  return (
    <div className={`${styles.banner} ${styles[size]}`} style={{ background: look.paint }} data-banner>
      {look.image && <img className={styles.image} src={look.image} alt="" />}
      {children}
    </div>
  );
}
