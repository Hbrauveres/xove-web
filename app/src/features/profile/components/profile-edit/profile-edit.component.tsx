import { Button } from "@shared/components/button";
import { ErrorNotice } from "@shared/components/error-notice";
import { Face } from "@shared/components/face";
import { Field } from "@shared/components/field";
import { ProfileBanner } from "@shared/components/profile-banner";
import { hueOf } from "@shared/utils/person-colour.util";
import { PAGE_FACE } from "../../constants/profile-page.constants";
import { ABOUT_MAX } from "../../constants/profile-rules.constants";
import { aboutProblem, seenLength } from "../../utils/name-check.util";
import { draftProblem } from "../../utils/profile-draft.util";
import { ProfileAccountList } from "../profile-account-list";
import { ProfileImageControl } from "../profile-image-control";
import { ProfileLayout } from "../profile-layout";
import { ProfileNameField } from "../profile-name-field";
import styles from "./profile-edit.component.module.css";
import type { ProfileEditProps } from "./types/profile-edit.types";

/**
 * My profile in edit mode: view mode's layout, each piece its control in place (the name beside the
 * picture, About on the left, the accounts on the right, the images' buttons), one footer with
 * Cancel and Save. What's wrong is said where it happens, before saving.
 */
export function ProfileEdit(props: ProfileEditProps) {
  const { mine, draft, onDraft, saving, error, onCancel, onSave, onUpload, onRemoveImage } = props;
  const { profile } = mine;
  const hue = hueOf(profile.code);
  const wrongAbout = aboutProblem(draft.about);
  const images = { onUpload, onRemove: onRemoveImage };
  return (
    <ProfileLayout
      label="Your profile, editing"
      banner={
        <ProfileBanner banner={profile.banner} code={profile.code} hue={hue} size="page">
          <span className={styles.bannerButtons}>
            <ProfileImageControl
              kind="banner"
              set={!!profile.banner}
              preview={<ProfileBanner banner={profile.banner} code={profile.code} hue={hue} size="screen" />}
              {...images}
            />
          </span>
        </ProfileBanner>
      }
      face={
        <>
          <Face name={draft.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />
          <ProfileImageControl
            kind="picture"
            set={!!profile.picture}
            preview={<Face name={draft.name} hue={hue} photo={profile.picture} size={PAGE_FACE} />}
            {...images}
          />
        </>
      }
      name={
        <>
          <h1 data-said>Edit your profile</h1>
          <ProfileNameField mine={mine} draft={draft} onName={(name) => onDraft({ ...draft, name })} />
        </>
      }
      about={
        <Field
          label="About you"
          hint="(optional)"
          rows={4}
          value={draft.about}
          onChange={(about) => onDraft({ ...draft, about })}
          limit={ABOUT_MAX}
          count={seenLength(draft.about)}
          note={wrongAbout}
          invalid={!!wrongAbout}
        />
      }
      accounts={
        <ProfileAccountList accounts={draft.accounts} onChange={(accounts) => onDraft({ ...draft, accounts })} />
      }
      foot={
        <>
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={saving || draftProblem(draft, mine)}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </>
      }
    />
  );
}
