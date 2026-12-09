import { STAGE_SIZE } from "../../constants/crop.constants";
import { EDITOR_COPY, EDITOR_WORDS } from "../../constants/image-editor.constants";
import styles from "./profile-image-stage.component.module.css";
import type { ProfileImageStageProps } from "./types/profile-image-stage.types";

/**
 * An image editor's photo area: the picture's round crop, ringed in white, with "Click and drag to adjust" under it;
 * the banner's whole area, the words on it. The words go once it's moved. With no photo, what shows instead (the
 * initial, the colours).
 */
export function ProfileImageStage({ kind, photo, canvas, empty }: ProfileImageStageProps) {
  const size = STAGE_SIZE[kind];
  return (
    <div className={`${styles.stage} ${styles[kind]}`} data-stage={kind}>
      {photo ? (
        <>
          <canvas
            ref={canvas}
            className={styles.photo}
            width={size.width}
            height={size.height}
            tabIndex={0}
            aria-label={EDITOR_WORDS[kind].photo}
            onPointerDown={photo.onPointerDown}
            onPointerMove={photo.onPointerMove}
            onPointerUp={photo.onPointerUp}
            onPointerCancel={photo.onPointerUp}
            onKeyDown={photo.onKeyDown}
          />
          {kind === "picture" && <span className={styles.ring} data-kept aria-hidden="true" />}
          {!photo.moved && (
            <span className={styles.hint} aria-hidden="true">
              {EDITOR_COPY.hint}
            </span>
          )}
        </>
      ) : (
        empty
      )}
    </div>
  );
}
