import { Face } from "@shared/components/face";
import { ProfileAccounts } from "@shared/components/profile-accounts";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileName } from "@shared/components/profile-name";
import { useHiddenNamesAsSeen } from "@shared/stores/admin-view-store";
import { hueOf } from "@shared/utils/person-colour.util";
import { POPUP_ACCOUNTS, POPUP_FACE } from "./constants/profile-card.constants";
import styles from "./profile-card.component.module.css";
import type { ProfileCardProps } from "./types/profile-card.types";

/**
 * A profile in a popup: the banner fading out at the top, the picture and the name beside it on its
 * foot, About, and the first accounts. No icons: the name is the way into the full profile.
 */
export function ProfileCard({ profile, mine, onOpen, live, talking }: ProfileCardProps) {
  const hue = hueOf(profile.code);
  const hiddenNames = useHiddenNamesAsSeen(profile.hiddenNames);
  const owner = mine ? "your" : profile.name;
  return (
    <article className={styles.card} aria-label={mine ? "Your profile" : `${profile.name}'s profile`}>
      <ProfileBanner
        banner={profile.banner}
        colours={profile.bannerColours}
        shows={profile.bannerShows}
        code={profile.code}
        hue={hue}
        size="card"
      />
      <div className={styles.who}>
        <span className={styles.face}>
          <Face
            name={profile.name}
            hue={hue}
            photo={profile.picture}
            size={POPUP_FACE}
            onAir={live}
            talking={talking}
          />
        </span>
        <div className={styles.name}>
          <ProfileName
            name={profile.name}
            previousNames={profile.previousNames}
            hiddenNames={hiddenNames}
            place="popup"
            onOpen={onOpen}
            openLabel={mine ? `Open your profile, ${profile.name}` : `Open ${profile.name}'s profile`}
          />
        </div>
        {profile.about && <p className={styles.about}>{profile.about}</p>}
        {profile.accounts.length > 0 && (
          <div className={styles.accounts}>
            <ProfileAccounts accounts={profile.accounts} owner={owner} limit={POPUP_ACCOUNTS} onMore={onOpen} />
          </div>
        )}
      </div>
    </article>
  );
}
