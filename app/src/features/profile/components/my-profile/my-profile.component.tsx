import { api, type ImageKind } from "@services/xove-api-service";
import { ProfileComments } from "../profile-comments";
import { ProfileEdit } from "../profile-edit";
import { ProfileMessage } from "../profile-message";
import { ProfileView } from "../profile-view";
import { useMyProfile } from "./hooks/use-my-profile.hook";
import { useProfileDraft } from "./hooks/use-profile-draft.hook";
import styles from "./my-profile.component.module.css";
import type { MyProfileProps } from "./types/my-profile.types";

/**
 * My own profile: as others see it, with Edit profile, the × on my previous names and the "…"
 * with the options on my comments. A picture or banner saves after its crop; the name, About and accounts by Save.
 */
export function MyProfile({ place }: MyProfileProps) {
  const { state, change } = useMyProfile();
  const mine = state.status === "ready" ? state.mine : null;
  const edit = useProfileDraft(mine, change);
  if (state.status === "loading") return <ProfileMessage text="Loading…" />;
  if (state.status === "failed") return <ProfileMessage text={state.message} />;
  const upload = async (kind: ImageKind, crop: Blob) =>
    void (await change(() => api.myProfile.uploadImage(kind, crop)));
  const removeImage = async (kind: ImageKind) => void (await change(() => api.myProfile.removeImage(kind)));
  const { profile } = state.mine;
  if (edit.draft)
    return (
      <div className={`${styles.edit} ${styles[place]}`}>
        <ProfileEdit
          mine={state.mine}
          draft={edit.draft}
          onDraft={edit.setDraft}
          saving={edit.saving}
          error={edit.error}
          onCancel={edit.cancel}
          onSave={() => void edit.save()}
          onUpload={upload}
          onRemoveImage={removeImage}
        />
      </div>
    );
  return (
    <ProfileView
      profile={profile}
      mine
      place={place}
      comments={<ProfileComments code={profile.code} ownerName={profile.name} mine />}
      onEdit={edit.edit}
      onHideName={(name) => void change(() => api.myProfile.hideName(name))}
      onHideAll={() => void change(() => api.myProfile.hideAllNames())}
    />
  );
}
