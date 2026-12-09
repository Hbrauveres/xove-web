import { api } from "@services/xove-api-service";
import { Face } from "@shared/components/face";
import { ProfileBanner } from "@shared/components/profile-banner";
import { hueOf } from "@shared/utils/person-colour.util";
import { EDITOR_FACE, EDITOR_SMALL_FACE } from "../../constants/image-editor.constants";
import { ProfileAboutPiece } from "../profile-about-piece";
import { ProfileAccountList } from "../profile-account-list";
import { ProfileBannerEditor } from "../profile-banner-editor";
import { ProfileComments } from "../profile-comments";
import { ProfileImageControl } from "../profile-image-control";
import { ProfilePictureEditor } from "../profile-picture-editor";
import { ProfileMessage } from "../profile-message";
import { ProfileNamePiece } from "../profile-name-piece";
import { ProfileView } from "../profile-view";
import { useMyProfile } from "./hooks/use-my-profile.hook";
import { imageEdits } from "./utils/image-edits.util";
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
  const images = imageEdits(change);
  const bannerSource = {
    banner: profile.banner,
    colours: profile.bannerColours,
    shows: profile.bannerShows,
    code: profile.code,
    hue,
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
              <ProfilePictureEditor
                place="dialog"
                banner={<ProfileBanner size="fill" {...bannerSource} />}
                initial={<Face name={profile.name} hue={hue} photo={null} size={EDITOR_FACE} />}
                onClose={close}
                {...images.picture}
              />
            )}
          />
        ),
        banner: (
          <ProfileImageControl
            label="Change your banner"
            window={(close) => (
              <ProfileBannerEditor
                place="dialog"
                face={<Face name={profile.name} hue={hue} photo={profile.picture} size={EDITOR_SMALL_FACE} />}
                source={bannerSource}
                onClose={close}
                {...images.banner}
              />
            )}
          />
        ),
      }}
      onHideName={(name) => void change(() => api.myProfile.hideName(name))}
      onHideAll={() => void change(() => api.myProfile.hideAllNames())}
    />
  );
}
