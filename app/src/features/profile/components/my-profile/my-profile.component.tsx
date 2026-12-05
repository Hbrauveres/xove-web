import { api, type ImageKind } from "@services/xove-api-service";
import { Face } from "@shared/components/face";
import { ProfileBanner } from "@shared/components/profile-banner";
import { hueOf } from "@shared/utils/person-colour.util";
import { PAGE_FACE } from "../../constants/profile-page.constants";
import { ProfileAboutPiece } from "../profile-about-piece";
import { ProfileAccountList } from "../profile-account-list";
import { ProfileComments } from "../profile-comments";
import { ProfileImageControl } from "../profile-image-control";
import { ProfileMessage } from "../profile-message";
import { ProfileNamePiece } from "../profile-name-piece";
import { ProfileView } from "../profile-view";
import { useMyProfile } from "./hooks/use-my-profile.hook";
import { usePieceEdit } from "./hooks/use-piece-edit.hook";
import type { MyProfileProps } from "./types/my-profile.types";

/**
 * My own profile: as others see it, each piece edited where it is (the name, About, the accounts,
 * the images' buttons), the × on my previous names and the "…" with the options on my comments.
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
            kind="picture"
            set={!!profile.picture}
            preview={<Face name={profile.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />}
            {...images}
          />
        ),
        banner: (
          <ProfileImageControl
            kind="banner"
            set={!!profile.banner}
            preview={<ProfileBanner banner={profile.banner} code={profile.code} hue={hue} size="page" />}
            {...images}
          />
        ),
      }}
      onHideName={(name) => void change(() => api.myProfile.hideName(name))}
      onHideAll={() => void change(() => api.myProfile.hideAllNames())}
    />
  );
}
