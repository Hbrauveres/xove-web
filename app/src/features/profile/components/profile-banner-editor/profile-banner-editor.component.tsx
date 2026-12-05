import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { Tabs } from "@shared/components/tabs";
import { ProfileBannerColours } from "../profile-banner-colours";
import { ProfileBannerCover } from "../profile-banner-cover";
import { ProfileBannerImage } from "../profile-banner-image";
import styles from "./profile-banner-editor.component.module.css";
import { EDITOR_COPY, EDITOR_TABS } from "./constants/profile-banner-editor.constants";
import { useBannerDraft } from "./hooks/use-banner-draft.hook";
import { useEditorSave } from "./hooks/use-editor-save.hook";
import type { EditorTab } from "../../types/banner-draft.types";
import type { ProfileBannerEditorProps } from "./types/profile-banner-editor.types";
import { coverPaint } from "./utils/cover-paint.util";
import { canSave } from "./utils/save-steps.util";

/**
 * My banner's editor: a card over the page, the banner large as its cover, and two tabs. Colours makes it from
 * colours (the type, how many, each one's colour, strength and place, the dice); Image keeps today's picture.
 * It opens on what shows; the tab it's saved on says what shows next. Cancel, Esc or a click outside forget it.
 */
export function ProfileBannerEditor({ source, onSave, onClose, random }: ProfileBannerEditorProps) {
  const edit = useBannerDraft(source, random);
  const { draft, picture } = edit;
  const hadPicture = !!source.banner;
  const { busy, save, cancel } = useEditorSave(hadPicture, onSave, onClose);
  const panel = (key: EditorTab) =>
    key === "colours" ? (
      <ProfileBannerColours
        palette={draft.palette}
        onType={edit.type}
        onCount={edit.count}
        onRoll={edit.roll}
        onColour={edit.colour}
        onStrength={edit.strength}
        onLock={edit.lock}
      />
    ) : (
      <ProfileBannerImage picture={picture} onCrop={edit.crop} onRemove={edit.remove} onCropping={edit.setCropping} />
    );
  const onImage = draft.tab === "image";
  const cover = (
    <ProfileBannerCover
      paint={coverPaint(draft, picture)}
      dots={draft.palette}
      onMove={edit.move}
      onLockPlace={(i) => edit.lock(i, "place")}
      plain={onImage || draft.palette.count === 1}
    >
      {onImage && !picture && <span className={styles.empty}>{EDITOR_COPY.noPicture}</span>}
    </ProfileBannerCover>
  );
  return (
    <Modal
      title={EDITOR_COPY.title}
      size="sm"
      cover={cover}
      closeOutside
      onCancel={cancel}
      actions={
        <>
          <Button variant="ghost" onClick={cancel}>
            {EDITOR_COPY.cancel}
          </Button>
          <Button onClick={() => void save(draft)} disabled={busy || edit.cropping || !canSave(draft, hadPicture)}>
            {busy ? EDITOR_COPY.saving : EDITOR_COPY.save}
          </Button>
        </>
      }
    >
      <Tabs tabs={EDITOR_TABS} chosen={draft.tab} onChoose={edit.tab} panel={panel} fit="each" look="words" />
    </Modal>
  );
}
