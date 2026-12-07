import { useMemo } from "react";
import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { Tabs } from "@shared/components/tabs";
import { ProfileBannerColours } from "../profile-banner-colours";
import { ProfileBannerCrop } from "../profile-banner-crop";
import { ProfileBannerCover } from "../profile-banner-cover";
import { ProfileBannerImage } from "../profile-banner-image";
import styles from "./profile-banner-editor.component.module.css";
import { EDITOR_COPY, EDITOR_TABS } from "./constants/profile-banner-editor.constants";
import { useBannerDraft } from "./hooks/use-banner-draft.hook";
import { useCropStep } from "./hooks/use-crop-step.hook";
import { useEditorSave } from "./hooks/use-editor-save.hook";
import type { EditorTab } from "../../types/banner-draft.types";
import type { ProfileBannerEditorProps } from "./types/profile-banner-editor.types";
import { coverPaint } from "./utils/cover-paint.util";
import { canSave } from "./utils/save-steps.util";

/**
 * My banner's editor: a card over the page, the banner large as its cover, and two tabs. Colours makes it from
 * colours (the type, how many, each one's colour, strength and place, the dice); Image places a picture right on
 * the cover, the cover being the crop.
 * It opens on what shows; the tab it's saved on says what shows next. Cancel, Esc or a click outside forget it;
 * while a picture is cropped, Cancel and Esc drop only the crop.
 */
export function ProfileBannerEditor({ source, onSave, onClose, random }: ProfileBannerEditorProps) {
  const edit = useBannerDraft(source, random);
  const { draft, picture } = edit;
  // The blend is computed once per change of the draft, not on every render.
  const paint = useMemo(() => coverPaint(draft, picture), [draft, picture]);
  const hadPicture = !!source.banner;
  const { busy, save, cancel } = useEditorSave(hadPicture, onSave, onClose);
  const step = useCropStep(edit.crop);
  // While a picture is cropped, the foot is the crop's: Cancel (and Esc) drop it, going back to the tab.
  const back = step.image ? step.back : cancel;
  const panel = (key: EditorTab) =>
    key === "colours" ? (
      <ProfileBannerColours palette={draft.palette} {...edit.calls} />
    ) : (
      <ProfileBannerImage
        picture={picture}
        crop={step.placing}
        onChoose={(file) => void step.choose(file)}
        onRemove={edit.remove}
      />
    );
  const onImage = draft.tab === "image";
  const cover = (
    <ProfileBannerCover
      paint={paint}
      dots={draft.palette}
      onMove={edit.move}
      onLockPlace={(i) => edit.lock(i, "place")}
      plain={onImage || draft.palette.count === 1}
    >
      {step.image && <ProfileBannerCrop canvas={step.canvas} crop={step.crop} />}
      {onImage && !picture && !step.image && <span className={styles.empty}>{EDITOR_COPY.noPicture}</span>}
    </ProfileBannerCover>
  );
  return (
    <Modal
      title={EDITOR_COPY.title}
      size="sm"
      cover={cover}
      closeOutside
      onCancel={back}
      actions={
        <>
          <Button variant="ghost" pill onClick={back}>
            {EDITOR_COPY.cancel}
          </Button>
          {step.image ? (
            <Button pill onClick={() => void step.use()}>
              {EDITOR_COPY.use}
            </Button>
          ) : (
            <Button pill onClick={() => void save(draft)} disabled={busy || !canSave(draft, hadPicture)}>
              {busy ? EDITOR_COPY.saving : EDITOR_COPY.save}
            </Button>
          )}
        </>
      }
    >
      <Tabs tabs={EDITOR_TABS} chosen={draft.tab} onChoose={edit.tab} panel={panel} fit="each" look="words" />
    </Modal>
  );
}
