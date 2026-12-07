import { useMemo } from "react";
import type { CssVars } from "@shared/types/css-vars.types";
import { bannerLook } from "@shared/utils/banner-look.util";
import styles from "./profile-banner.component.module.css";
import type { ProfileBannerProps } from "./types/profile-banner.types";

/**
 * A banner: a person's picture, covering, or their colours (saved, or drawn from their code), as one still
 * background, computed once for its colours; on a screen with no person (Admin), the ground it's given. In the
 * popup and on a screen it fades out under the words on it, the fade darker over light colours.
 */
export function ProfileBanner(props: ProfileBannerProps) {
  const { size, children, ground, banner, colours, shows, code, hue } = props;
  const look = useMemo(
    () =>
      ground !== undefined
        ? { image: null, paint: ground, fade: 0 }
        : bannerLook({ banner, colours, shows, code, hue }),
    [ground, banner, colours, shows, code, hue],
  );
  const style: CssVars = { "--banner-paint": look.paint, "--banner-light": look.fade };
  return (
    <div className={`${styles.banner} ${styles[size]}`} style={style} data-banner>
      {look.image && <img className={styles.image} src={look.image} alt="" />}
      {children}
    </div>
  );
}
