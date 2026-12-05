import { api, type ImageKind } from "@services/xove-api-service";
import { Face } from "@shared/components/face";
import { hueOf } from "@shared/utils/person-colour.util";
import { PAGE_FACE } from "../../constants/profile-page.constants";
import { ProfileAboutPiece } from "../profile-about-piece";
import { ProfileAccountList } from "../profile-account-list";
import type { SaveStep } from "../../types/banner-draft.types";
import { ProfileBannerEditor } from "../profile-banner-editor";
import { ProfileComments } from "../profile-comments";
import { ProfileImageControl } from "../profile-image-control";
import { ProfileImagePopup } from "../profile-image-popup";
import { ProfileMessage } from "../profile-message";
import { ProfileNamePiece } from "../profile-name-piece";
import { ProfileView } from "../profile-view";
import { useMyProfile } from "./hooks/use-my-profile.hook";
import { stepCall } from "./utils/step-call.util";
import { usePieceEdit } from "./hooks/use-piece-edit.hook";
import type { MyProfileProps } from "./types/my-profile.types";

/**
 * My own profile: as others see it, each piece edited where it is (the name, About, the accounts,
 * the picture's popup and the banner editor), the × on my previous names and the "…" with the options on my comments.
 */
export function MyProfile({ place }: MyProfileProps) {
  const { state, change, saveAccounts } = useMyProfile();
  const edit = usePieceEdit(state.status === "ready" ? state.mine : null, change);
  if (state.status === "loading") return <ProfileMessage text="Loading…" />;
  if (state.status === "failed") return <ProfileMessage text={state.message} />;
  const { mine } = state;
  const { profile } = mine;
  const hue = hueOf(profile.code);
  const images = {
    onUpload: async (kind: ImageKind, crop: Blob) => void (await change(() => api.myProfile.uploadImage(kind, crop))),
    onRemove: async (kind: ImageKind) => void (await change(() => api.myProfile.removeImage(kind))),
  };
  const bannerSource = {
    banner: profile.banner,
    colours: profile.bannerColours,
    shows: profile.bannerShows,
    code: profile.code,
    hue,
  };
  // The editor's steps, one after the other: a refusal stops the rest and is said in the editor.
  const saveBanner = async (steps: SaveStep[]) => {
    for (const step of steps) await change(stepCall(step));
  };
  return (
    <ProfileView
      profile={profile}
      mine
      place={place}
      comments={<ProfileComments code={profile.code} ownerName={profile.name} mine />}
      pieces={{
        name: (shown) => <ProfileNamePiece mine={mine} shown={shown} edit={edit} />,
        about: (shown) => <ProfileAboutPiece shown={shown} edit={edit} />,
        accounts: <ProfileAccountList accounts={profile.accounts} onChange={saveAccounts} />,
        picture: (
          <ProfileImageControl
            label="Change your picture"
            window={(close) => (
              <ProfileImagePopup
                kind="picture"
                set={!!profile.picture}
                preview={<Face name={profile.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />}
                onClose={close}
                {...images}
              />
            )}
          />
        ),
        banner: (
          <ProfileImageControl
            label="Change your banner"
            window={(close) => <ProfileBannerEditor source={bannerSource} onSave={saveBanner} onClose={close} />}
          />
        ),
      }}
      onHideName={(name) => void change(() => api.myProfile.hideName(name))}
      onHideAll={() => void change(() => api.myProfile.hideAllNames())}
    />
  );
}
