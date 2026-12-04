import { Face } from "@shared/components/face";
import { ProfileAccounts } from "@shared/components/profile-accounts";
import { ProfileActions } from "@shared/components/profile-actions";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileName } from "@shared/components/profile-name";
import { hueOf } from "@shared/utils/person-colour.util";
import { POPUP_ACCOUNTS, POPUP_FACE } from "./constants/profile-card.constants";
import styles from "./profile-card.component.module.css";
import type { ProfileCardProps } from "./types/profile-card.types";

/**
 * A profile in a popup: the banner, the picture over its bottom left, the name with its previous
 * names and the actions beside it, About, and the first accounts.
 */
export function ProfileCard({ profile, mine }: ProfileCardProps) {
  const hue = hueOf(profile.code);
  const owner = mine ? "your" : profile.name;
  return (
    <article className={styles.card} aria-label={mine ? "Your profile" : `${profile.name}'s profile`}>
      <ProfileBanner banner={profile.banner} code={profile.code} hue={hue} size="card" />
      <div className={styles.who}>
        <span className={styles.face}>
          <Face name={profile.name} hue={hue} photo={profile.picture} size={POPUP_FACE} />
        </span>
        <ProfileName
          name={profile.name}
          previousNames={profile.previousNames}
          hiddenNames={profile.hiddenNames}
          place="popup"
        >
          <ProfileActions name={profile.name} code={profile.code} mine={mine} />
        </ProfileName>
        {profile.about && <p className={styles.about}>{profile.about}</p>}
        {profile.accounts.length > 0 && (
          <div className={styles.accounts}>
            <ProfileAccounts
              accounts={profile.accounts}
              owner={owner}
              limit={POPUP_ACCOUNTS}
              page={`/u/${profile.code}`}
            />
          </div>
        )}
      </div>
    </article>
  );
}
