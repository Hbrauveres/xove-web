import { EntryPerson } from "@shared/components/entry-person";
import { Face } from "@shared/components/face";
import { Field } from "@shared/components/field";
import { hueOf } from "@shared/utils/person-colour.util";
import { NAME_MAX } from "../../constants/profile-rules.constants";
import { seenLength } from "../../utils/name-check.util";
import { ProfileEditorCard } from "../profile-editor-card";
import { ProfileSetUpTile } from "../profile-set-up-tile";
import styles from "./profile-set-up-card.component.module.css";
import { SET_UP_CARD_COPY as COPY, SET_UP_THUMB } from "./constants/profile-set-up-card.constants";
import type { ProfileSetUpCardProps } from "./types/profile-set-up-card.types";
import { Button } from "@shared/components/button";
import { bannerWords, pictureWords } from "./utils/tile-words.util";

/**
 * Set up your profile's own card: my banner fading in at its top, my round face, the name being typed and my code;
 * the Name field (Google's to start, the profile's rules), the Picture and Banner tiles saying what they hold, and
 * Continue.
 */
export function ProfileSetUpCard(props: ProfileSetUpCardProps) {
  const { profile, banner, name, wrong, going, onGo, onOpen } = props;
  const banners = bannerWords(profile);
  return (
    <ProfileEditorCard
      title={COPY.title}
      place="step"
      top={<div className={styles.banner}>{banner}</div>}
      face={
        <div className={styles.who}>
          <EntryPerson name={name} code={profile.code} picture={profile.picture} />
        </div>
      }
      onCancel={() => undefined}
      actions={
        <Button variant="entry" disabled={!!wrong || going} onClick={onGo}>
          {COPY.go}
        </Button>
      }
    >
      <Field
        lines="one"
        label={COPY.name}
        value={name}
        onChange={props.onName}
        limit={NAME_MAX}
        count={seenLength(name)}
        note={wrong}
        invalid={!!wrong}
      />
      <div className={styles.tiles}>
        <ProfileSetUpTile
          kind="picture"
          label={COPY.picture}
          words={pictureWords(profile)}
          set={!!profile.picture}
          thumb={<Face name={name} hue={hueOf(profile.code)} photo={profile.picture} size={SET_UP_THUMB} />}
          onOpen={() => onOpen("picture")}
        />
        <ProfileSetUpTile
          kind="banner"
          label={COPY.banner}
          words={banners}
          set={banners !== COPY.drawn}
          thumb={banner}
          onOpen={() => onOpen("banner")}
        />
      </div>
    </ProfileEditorCard>
  );
}
