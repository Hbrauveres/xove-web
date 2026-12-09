import { EntryGlow } from "@shared/components/entry-glow";
import { EntryShell } from "@shared/components/entry-shell";
import { ProfileBanner } from "@shared/components/profile-banner";
import { useAuth } from "@shared/stores/auth-store";
import { useMyProfile } from "../../hooks/use-my-profile.hook";
import { ProfileMessage } from "../profile-message";
import { ProfileSetUpCard } from "../profile-set-up-card";
import { ProfileSetUpEditor } from "../profile-set-up-editor";
import styles from "./profile-set-up.page.module.css";
import { SET_UP_LINKS } from "./constants/profile-set-up.constants";
import { useSetUp } from "./hooks/use-set-up.hook";
import { bannerSource } from "@shared/utils/banner-source.util";

/**
 * Set up your profile: once, before the room, for a new member. One card, as on the pages before the room (my
 * banner, my face, the name, the Picture and Banner tiles, Continue); a tile turns the card into its editor, in the
 * same place. The glow behind follows the banner being edited.
 */
export function SetUpPage() {
  const { state: auth } = useAuth();
  const { state, change } = useMyProfile();
  const step = useSetUp(auth.status === "signedIn" ? auth.me.name : "");
  if (state.status === "loading") return <ProfileMessage text="Loading…" />;
  if (state.status === "failed") return <ProfileMessage text={state.message} />;

  const { profile } = state.mine;
  const banner = <ProfileBanner size="fill" {...bannerSource(profile)} />;
  return (
    <EntryShell layout="card" links={SET_UP_LINKS}>
      <div className={styles.place}>
        <EntryGlow paint={step.look}>{banner}</EntryGlow>
        {step.editor ? (
          <ProfileSetUpEditor
            editor={step.editor}
            mine={state.mine}
            name={step.name}
            change={change}
            onClose={step.close}
            onLook={step.setLook}
          />
        ) : (
          <ProfileSetUpCard
            profile={profile}
            banner={banner}
            name={step.name}
            onName={step.type}
            wrong={step.wrong}
            going={step.going}
            onGo={step.go}
            onOpen={step.open}
          />
        )}
      </div>
    </EntryShell>
  );
}
