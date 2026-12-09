import { Face } from "@shared/components/face";
import { ProfileAccounts } from "@shared/components/profile-accounts";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileName } from "@shared/components/profile-name";
import { SoftCard } from "@shared/components/soft-card";
import { useHiddenNamesAsSeen } from "@shared/stores/admin-view-store";
import { hueOf } from "@shared/utils/person-colour.util";
import { PAGE_FACE } from "./constants/profile-view.constants";
import { joinedLine } from "./utils/joined-line.util";
import { ProfileCodeCard } from "../profile-code-card";
import styles from "./profile-view.component.module.css";
import type { ProfileViewProps } from "./types/profile-view.types";
import { piecesAsShown } from "./utils/pieces-as-shown.util";

/**
 * A profile as everyone sees it, mine included: the banner behind the top, as tall as what
 * stands on it and fading out just under it; on its foot the picture, the name with its previous names, About and when
 * they joined; then Find me on and the code on the left, Comments on the right. On my own, my
 * pieces in their places (each edited where it is) and the × on my previous names.
 */
export function ProfileView({ profile, mine, place, comments, pieces, onHideName, onHideAll }: ProfileViewProps) {
  const hue = hueOf(profile.code);
  const hiddenNames = useHiddenNamesAsSeen(profile.hiddenNames);
  const joined = joinedLine(profile.joined);
  const name = (
    <ProfileName
      name={profile.name}
      previousNames={profile.previousNames}
      hiddenNames={hiddenNames}
      place="page"
      onRemove={onHideName}
      onRemoveAll={onHideAll}
    />
  );
  const about = profile.about && <p className={styles.about}>{profile.about}</p>;
  const accounts = profile.accounts.length > 0 && (
    <SoftCard title="Find me on" note={`Where to reach ${mine ? "you" : "them"} outside Xovê.`}>
      <ProfileAccounts accounts={profile.accounts} owner={mine ? "your" : profile.name} layout="rows" />
    </SoftCard>
  );
  const own = pieces ?? piecesAsShown(accounts);
  return (
    <article
      className={`${styles.profile} ${styles[place]}`}
      aria-label={mine ? "Your profile" : `${profile.name}'s profile`}
    >
      <div className={styles.top}>
        <ProfileBanner
          banner={profile.banner}
          colours={profile.bannerColours}
          shows={profile.bannerShows}
          code={profile.code}
          hue={hue}
          size="screen"
        />
        {own.banner && <span className={styles.bannerButton}>{own.banner}</span>}
        <div className={styles.id}>
          <span className={styles.face}>
            <Face name={profile.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />
            {own.picture && <span className={styles.pictureButton}>{own.picture}</span>}
          </span>
          <div className={styles.who}>
            {own.name(name)}
            {own.about(about)}
            {joined && <p className={styles.joined}>{joined}</p>}
          </div>
        </div>
      </div>
      <div className={styles.grid}>
        <div className={styles.columns}>
          <div className={styles.side}>
            {own.accounts}
            <ProfileCodeCard name={profile.name} code={profile.code} mine={mine} />
          </div>
          <div className={styles.main}>{comments}</div>
        </div>
      </div>
    </article>
  );
}
