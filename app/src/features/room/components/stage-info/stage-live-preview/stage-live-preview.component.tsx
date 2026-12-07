import { Face } from "@shared/components/face";
import { LabelPill } from "@shared/components/label-pill";
import { PersonName } from "@shared/components/person-name";
import { Tooltip } from "@shared/components/tooltip";
import { hasRow } from "../../../utils/has-row.util";
import { StageScreenVideo } from "../../stage/stage-screen-video";
import { StageVideoFrame } from "../../stage/stage-video-frame";
import { usePreviewRow } from "./hooks/use-preview-row.hook";
import styles from "./stage-live-preview.component.module.css";
import type { StageLivePreviewProps } from "./types/stage-live-preview.types";
import { previewWords } from "./utils/preview-words.util";
import { stackOf } from "./utils/stack.util";

/**
 * One small preview of someone else's stream: a click puts it on the stage. Someone sharing a screen
 * and a camera: the other picture peeks out behind, like a deck. Pointing at it (or the keyboard's
 * focus) opens its row of buttons, and Tab goes into it. My own preview has a row only for its swap.
 * Its label, the name alone, opens the person's profile; what it is ("Screen", "Camera") sits apart,
 * in the top corner.
 */
export function StageLivePreview(props: StageLivePreviewProps) {
  const { sharer: s, swapped, swapping, talking, tray, onPick, onProfile } = props;
  const { both, feed, video, back, backVideo } = stackOf(s, swapped);
  const { item, picture, isOpen, ...on } = usePreviewRow(s.person.id, hasRow(s), tray);
  if (!feed) return null;
  const words = previewWords(s, feed);
  return (
    <li
      ref={item}
      className={styles.item}
      data-stacked={both || undefined}
      data-open={isOpen || undefined}
      data-swapping={swapping || undefined}
      data-talking={talking || undefined}
      onPointerEnter={on.onPointerEnter}
      onPointerLeave={on.onPointerLeave}
    >
      {both && (
        <span className={styles.behind} aria-hidden="true">
          {backVideo && <StageScreenVideo key={back?.kind} video={backVideo} label="" />}
        </span>
      )}
      <button
        type="button"
        className={styles.preview}
        aria-label={words.label}
        onFocus={on.onFocus}
        onBlur={on.onBlur}
        onKeyDown={on.onKeyDown}
        onClick={() => onPick(s.person.id)}
      >
        <StageVideoFrame ref={picture} className={styles.video}>
          {video ? (
            <StageScreenVideo video={video} label={words.picture} />
          ) : (
            <span className={styles.loading}>Loading…</span>
          )}
        </StageVideoFrame>
        {/* Its spoken name says it already. */}
        <span className={styles.kind} aria-hidden="true">
          <LabelPill>{words.kind}</LabelPill>
        </span>
      </button>
      {/* Beside the preview's button, not in it: the label opens the person's profile, the rest picks. */}
      <Tooltip text={words.pill} cutOnly>
        <button type="button" className={styles.chip} onClick={(e) => onProfile(s.person.id, e.currentTarget)}>
          <span data-said>{words.profile}:</span>{" "}
          <LabelPill lead={<Face name={s.person.name} hue={s.person.hue} photo={s.person.picture} size={16} />}>
            <PersonName name={words.pill} tip={false} />
          </LabelPill>
        </button>
      </Tooltip>
    </li>
  );
}
