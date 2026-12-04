import { useEffect, useEffectEvent } from "react";
import { useSearchParams } from "react-router";
import { api, type ImageKind } from "@services/xove-api-service";
import { PageBar } from "@shared/components/page-bar";
import { PageShell } from "@shared/components/page-shell";
import { Toast } from "@shared/components/toast";
import { useMyProfile } from "./hooks/use-my-profile.hook";
import { useProfileDraft } from "./hooks/use-profile-draft.hook";
import { ProfileEdit } from "../profile-edit";
import { ProfileView } from "../profile-view";

/**
 * `/profile`: my own page, as others see it, with Edit profile; `?edit` (the popup's pencil) opens
 * it in edit mode. A picture or banner saves after its crop; the name, About and accounts by Save.
 */
export function ProfilePage() {
  const { state, change } = useMyProfile();
  const mine = state.status === "ready" ? state.mine : null;
  const edit = useProfileDraft(mine, change);
  const [search, setSearch] = useSearchParams();
  const askedToEdit = search.has("edit");
  // Once, when my profile is in and the address asks for edit mode: the address then drops `?edit`.
  const startEditing = useEffectEvent(() => {
    edit.edit();
    setSearch({}, { replace: true });
  });
  const ready = mine !== null;
  useEffect(() => {
    if (ready && askedToEdit) startEditing();
  }, [ready, askedToEdit]);

  if (state.status === "loading") return <PageShell variant="message">Loading…</PageShell>;
  if (state.status === "failed") return <PageShell variant="message">{state.message}</PageShell>;
  const upload = async (kind: ImageKind, crop: Blob) =>
    void (await change(() => api.myProfile.uploadImage(kind, crop)));
  const removeImage = async (kind: ImageKind) => void (await change(() => api.myProfile.removeImage(kind)));
  return (
    <PageShell variant="wide" bar={<PageBar section="profile" />}>
      <Toast page />
      {edit.draft ? (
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
      ) : (
        <ProfileView
          profile={state.mine.profile}
          mine
          onEdit={edit.edit}
          onHideName={(name) => void change(() => api.myProfile.hideName(name))}
          onHideAll={() => void change(() => api.myProfile.hideAllNames())}
        />
      )}
    </PageShell>
  );
}
