import { ControlLabel } from "@shared/components/control-label";
import { Face } from "@shared/components/face";
import { ProfileAccounts } from "@shared/components/profile-accounts";
import { ProfileActions } from "@shared/components/profile-actions";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileName } from "@shared/components/profile-name";
import { hueOf } from "@shared/utils/person-colour.util";
import { PAGE_FACE } from "../../constants/profile-page.constants";
import { ProfileLayout } from "../profile-layout";
import styles from "./profile-view.component.module.css";
import type { ProfileViewProps } from "./types/profile-view.types";

/**
 * A profile as everyone sees it, mine included: no text boxes. Copy profile code; on my own, Edit
 * profile and the × on my previous names. About, and "Find me on", only when there's something.
 */
export function ProfileView({ profile, mine, onEdit, onHideName, onHideAll }: ProfileViewProps) {
  const hue = hueOf(profile.code);
  return (
    <ProfileLayout
      label={mine ? "Your profile" : `${profile.name}'s profile`}
      banner={<ProfileBanner banner={profile.banner} hue={hue} size="page" />}
      face={<Face name={profile.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />}
      name={
        <ProfileName
          name={profile.name}
          previousNames={profile.previousNames}
          hiddenNames={profile.hiddenNames}
          place="page"
          onRemove={onHideName}
          onRemoveAll={onHideAll}
        />
      }
      actions={<ProfileActions name={profile.name} code={profile.code} mine={mine} onPage onEdit={onEdit} />}
      about={
        profile.about && (
          <>
            <ControlLabel>About</ControlLabel>
            <p className={styles.about}>{profile.about}</p>
          </>
        )
      }
      accounts={
        profile.accounts.length > 0 && (
          <>
            <ControlLabel>Find me on</ControlLabel>
            <ProfileAccounts accounts={profile.accounts} owner={mine ? "your" : profile.name} layout="rows" />
          </>
        )
      }
    />
  );
}
