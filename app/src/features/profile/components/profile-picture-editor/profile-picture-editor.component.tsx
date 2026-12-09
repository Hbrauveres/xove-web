import { useRef } from "react";
import { EDITOR_WORDS } from "../../constants/image-editor.constants";
import { ProfileCropZoom } from "../profile-crop-zoom";
import { ProfileEditorCard } from "../profile-editor-card";
import { ProfileFileChooser } from "../profile-file-chooser";
import { ProfileImageActions } from "../profile-image-actions";
import { ProfileImageStage } from "../profile-image-stage";
import { ProfileRecentRow } from "../profile-recent-row";
import { ProfileRemoveQuestion } from "../profile-remove-question";
import styles from "./profile-picture-editor.component.module.css";
import { usePictureEditor } from "./hooks/use-picture-editor.hook";
import type { ProfilePictureEditorProps } from "./types/profile-picture-editor.types";

/**
 * My picture's editor, in its card (workspace spec 0296): my banner along the top, the photo in the large round crop
 * over its edge with "Click and drag to adjust" under it; the zoom; the recent pictures; Change and the trash on the
 * left, Cancel and Save on the right. It opens on the picture in use, where it was left (the circle dark till it
 * comes); the wheel zooms anywhere on the card. With no picture, my initial: a click chooses one.
 */
export function ProfilePictureEditor({ initial, place, banner, ...calls }: ProfilePictureEditorProps) {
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
    <ProfileEditorCard
      title={words.title}
      place={place}
      onCancel={cancel}
      onWheel={photoView.onWheel}
      top={<div className={styles.banner}>{banner}</div>}
      face={
        <div className={styles.face}>
          <ProfileImageStage
            kind="picture"
            photo={photo && photoView}
            canvas={photoView.drawOn}
            empty={editor.loading ? null : empty}
          />
        </div>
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
    </ProfileEditorCard>
  );
}
