import { Face } from "@shared/components/face";
import { ProfileBanner } from "@shared/components/profile-banner";
import { hueOf } from "@shared/utils/person-colour.util";
import { EDITOR_FACE, EDITOR_SMALL_FACE } from "../../constants/image-editor.constants";
import { bannerSource } from "@shared/utils/banner-source.util";
import { imageEdits } from "../../utils/image-edits.util";
import { ProfileBannerEditor } from "../profile-banner-editor";
import { ProfilePictureEditor } from "../profile-picture-editor";
import type { ProfileSetUpEditorProps } from "./types/profile-set-up-editor.types";

/**
 * In Set up your profile, the picture's or the banner's editor in the card's place: the same editors as on the
 * profile, saving the same way; closing either brings the step's card back.
 */
export function ProfileSetUpEditor({ editor, mine, name, change, onClose, onLook }: ProfileSetUpEditorProps) {
  const { profile } = mine;
  const hue = hueOf(profile.code);
  const images = imageEdits(change);
  const source = bannerSource(profile);
  if (editor === "picture")
    return (
      <ProfilePictureEditor
        place="step"
        banner={<ProfileBanner size="fill" {...source} />}
        initial={<Face name={name} hue={hue} photo={null} size={EDITOR_FACE} />}
        onClose={onClose}
        {...images.picture}
      />
    );
  return (
    <ProfileBannerEditor
      place="step"
      face={<Face name={name} hue={hue} photo={profile.picture} size={EDITOR_SMALL_FACE} />}
      source={source}
      onClose={onClose}
      onLook={onLook}
      {...images.banner}
    />
  );
}
