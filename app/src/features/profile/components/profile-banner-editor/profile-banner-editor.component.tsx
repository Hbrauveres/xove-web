import { Tabs } from "@shared/components/tabs";
import { EDITOR_WORDS } from "../../constants/image-editor.constants";
import { ProfileBannerColours } from "../profile-banner-colours";
import { ProfileBannerCover } from "../profile-banner-cover";
import { ProfileBannerDice } from "../profile-banner-dice";
import { ProfileBannerImage } from "../profile-banner-image";
import { ProfileEditorCard } from "../profile-editor-card";
import { ProfileFileChooser } from "../profile-file-chooser";
import { ProfileImageActions } from "../profile-image-actions";
import { ProfileImageStage } from "../profile-image-stage";
import { ProfileRemoveQuestion } from "../profile-remove-question";
import styles from "./profile-banner-editor.component.module.css";
import { EDITOR_TABS, NO_PICTURE } from "./constants/profile-banner-editor.constants";
import { useBannerEditor } from "./hooks/use-banner-editor.hook";
import type { EditorTab } from "../../types/banner-draft.types";
import type { ProfileBannerEditorProps } from "./types/profile-banner-editor.types";

/**
 * My banner's editor, in its card (workspace spec 0296): the card's banner is the editor, my picture small under its
 * edge, then two tabs. Colours makes it from colours, dragged on the banner by their numbers, the dice at the bottom
 * left; Image places a photo, dragged and zoomed on the banner itself, with the zoom and the recent banners. Each tab
 * shows its own: a photo being placed waits on Image while the colours are changed. It opens on what shows; the tab
 * it's saved on says what shows next, and both are kept. Cancel, Esc or a click outside forget it.
 */
export function ProfileBannerEditor({ place, face, ...props }: ProfileBannerEditorProps) {
  const { edit, draft, image, removal, paint, chooser, choose, onImage, ...acts } = useBannerEditor(props);
  const words = EDITOR_WORDS.banner;
  const panel = (key: EditorTab) =>
    key === "colours" ? (
      <ProfileBannerColours palette={draft.palette} {...edit.calls} />
    ) : (
      <ProfileBannerImage editor={image} onAdd={choose} />
    );
  const cover = (
    <ProfileBannerCover
      paint={paint}
      dots={draft.palette}
      onMove={edit.move}
      onLockPlace={(i) => edit.lock(i, "place")}
      plain={onImage}
    >
      {onImage && (
        <div className={styles.stage}>
          <ProfileImageStage
            kind="banner"
            photo={image.photo && image.photoView}
            canvas={image.photoView.drawOn}
            empty={image.loading ? null : <span className={styles.empty}>{NO_PICTURE}</span>}
          />
        </div>
      )}
    </ProfileBannerCover>
  );
  return (
    <ProfileEditorCard
      title={words.title}
      place={place}
      top={cover}
      face={<div className={styles.face}>{face}</div>}
      onCancel={acts.cancel}
      onWheel={onImage ? image.photoView.onWheel : undefined}
      actions={
        <ProfileImageActions
          kind="banner"
          lead={onImage ? undefined : <ProfileBannerDice palette={draft.palette} onRoll={edit.calls.onRoll} />}
          onChange={onImage ? choose : undefined}
          onRemove={onImage && image.inUse ? removal.ask : undefined}
          onCancel={acts.cancel}
          onSave={acts.save}
          canSave={acts.canSave}
          busy={acts.busy}
        />
      }
    >
      <Tabs tabs={EDITOR_TABS} chosen={draft.tab} onChoose={edit.tab} panel={panel} fit="each" look="words" />
      <ProfileFileChooser label={words.chooser} onChoose={acts.pick} ref={chooser} />
      {removal.asking && (
        <ProfileRemoveQuestion question={words.question} onConfirm={removal.confirm} onCancel={removal.keep} />
      )}
    </ProfileEditorCard>
  );
}
