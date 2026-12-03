import styles from "./profile-banner.component.module.css";
import type { ProfileBannerProps } from "./types/profile-banner.types";
import { hueBanner } from "./utils/hue-banner.util";

/** A profile's banner, 3 : 1 as it was cropped; with none, the person's own hue, darker. */
export function ProfileBanner({ banner, hue, size, children }: ProfileBannerProps) {
  return (
    <div className={`${styles.banner} ${styles[size]}`} style={{ background: hueBanner(hue) }}>
      {banner && <img className={styles.image} src={banner} alt="" />}
      {children}
    </div>
  );
}
