import styles from "./profile-banner.component.module.css";
import type { ProfileBannerProps } from "./types/profile-banner.types";
import { generatedBanner } from "./utils/generated-banner.util";

/**
 * A profile's banner: the image, covering; with none, the one drawn from the person's colour and
 * code. In the popup and on the profile screen it fades out under the name.
 */
export function ProfileBanner({ banner, code, hue, size, children }: ProfileBannerProps) {
  return (
    <div className={`${styles.banner} ${styles[size]}`} style={{ background: generatedBanner(code, hue) }}>
      {banner && <img className={styles.image} src={banner} alt="" />}
      {children}
    </div>
  );
}
