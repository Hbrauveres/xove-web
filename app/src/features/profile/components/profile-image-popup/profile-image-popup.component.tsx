import { useRef } from "react";
import { Modal } from "@shared/components/modal";
import { EDITOR_WORDS } from "../../constants/image-editor.constants";
import { ProfileCropZoom } from "../profile-crop-zoom";
import { ProfileFileChooser } from "../profile-file-chooser";
import { ProfileImageActions } from "../profile-image-actions";
import { ProfileImageStage } from "../profile-image-stage";
import { ProfileRecentRow } from "../profile-recent-row";
import { ProfileRemoveQuestion } from "../profile-remove-question";
import styles from "./profile-image-popup.component.module.css";
import { usePictureEditor } from "./hooks/use-picture-editor.hook";
import type { ProfileImagePopupProps } from "./types/profile-image-popup.types";

/**
 * My picture's editor, opened from the round button on it: the photo on top with the circle that's kept and "Your
 * picture" on it; the zoom under it; the recent pictures; Change and the trash on the left, Cancel and Save on the
 * right. It opens on the picture in use, where it was left (the photo area dark till it comes); the wheel zooms
 * anywhere on the card. With no picture, my initial: a click chooses one.
 */
export function ProfileImagePopup({ initial, ...calls }: ProfileImagePopupProps) {
  const words = EDITOR_WORDS.picture;
  const chooser = useRef<HTMLInputElement>(null);
  const choose = () => chooser.current?.click();
  const { editor, removal, busy, save, cancel } = usePictureEditor(calls);
  const { photo, photoView, recent } = editor;
  const empty = (
    <button type="button" className={styles.initial} aria-label={words.choose} onClick={choose}>
      {initial}
    </button>
  );
  return (
    <Modal
      title={words.title}
      titleOnCover
      size="sm"
      closeOutside
      onCancel={cancel}
      onWheel={photoView.onWheel}
      cover={
        <ProfileImageStage
          kind="picture"
          photo={photo && photoView}
          canvas={photoView.drawOn}
          empty={editor.loading ? null : empty}
        />
      }
      actions={
        <ProfileImageActions
          kind="picture"
          onChange={choose}
          onRemove={editor.inUse ? removal.ask : undefined}
          onCancel={cancel}
          onSave={() => void save()}
          canSave={editor.changed}
          busy={busy}
        />
      }
    >
      <div className={styles.tools}>
        <ProfileCropZoom zoom={photoView.view.zoom} onZoom={photoView.zoom} max={editor.zoomMax} disabled={!photo} />
        {!!recent.list?.length && (
          <ProfileRecentRow
            kind="picture"
            list={recent.list}
            shown={editor.shown}
            onAdd={choose}
            onPick={(image) => void editor.pick(image)}
            onForget={(code) => void editor.forget(code)}
          />
        )}
      </div>
      <ProfileFileChooser label={words.chooser} onChoose={(file) => void editor.choose(file)} ref={chooser} />
      {removal.asking && (
        <ProfileRemoveQuestion question={words.question} onConfirm={removal.confirm} onCancel={cancel} />
      )}
    </Modal>
  );
}
