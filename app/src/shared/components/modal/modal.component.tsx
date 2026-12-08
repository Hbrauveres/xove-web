import { useCallback, useEffect, useId, useRef } from "react";
import { LayerBar } from "@shared/components/layer-bar";
import styles from "./modal.component.module.css";
import type { ModalProps } from "./types/modal.types";
import { dialogAnswers } from "./utils/dialog-answers.util";
import { headingMarks } from "./utils/heading-marks.util";
import { passRef } from "./utils/pass-ref.util";
import { useCloseOutside } from "./hooks/use-close-outside.hook";
import { keepTabInside } from "./utils/keep-tab-inside.util";

/**
 * A window over everything: the browser's own modal dialog, so the page behind is out of reach.
 * Tab goes round its controls; Escape asks its holder (`onCancel`), only the top window's: one
 * opened inside another (a window over a layer) closes alone. Its heading names it, its
 * buttons sit at its foot. As a layer, it's a whole screen over the room, the room
 * dimmed behind it with no blur (a blur over a playing video costs work on every frame); its
 * heading sits in a bar floating at its top, after the back arrow. A window may have a cover, edge to edge at its
 * top, above its heading or with its heading on it, and close on a click outside.
 */
export function Modal(props: ModalProps) {
  const { title, children, onCancel, actions, describedBy, keepOpen, cover, titleOnCover, closeOutside } = props;
  const { size = "md", ref, onWheel, centred } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const layer = size === "layer";
  const setDialog = useCallback(
    (element: HTMLDialogElement | null) => {
      dialog.current = element;
      passRef(ref, element);
    },
    [ref],
  );
  useEffect(() => {
    const shown = dialog.current;
    shown?.showModal();
    return () => shown?.close();
  }, []);
  const answers = dialogAnswers(onCancel, { layer, keepOpen });
  useCloseOutside(dialog, !!closeOutside, onCancel);
  const onCover = cover ? titleOnCover : false;
  const named = (
    <h2 id={heading} className={styles.title} {...headingMarks(onCover, centred)}>
      {title}
    </h2>
  );
  return (
    <dialog
      ref={setDialog}
      className={`${styles.window} ${styles[size]}${cover ? ` ${styles.covered}` : ""}`}
      data-scroll={layer ? "slim" : undefined}
      aria-modal="true"
      aria-labelledby={heading}
      aria-describedby={describedBy}
      onKeyDown={keepTabInside}
      onCancel={answers.onCancel}
      onClose={answers.onClose}
      onWheel={onWheel}
    >
      {layer ? (
        <>
          <LayerBar headingId={heading} title={title} onBack={onCancel} />
          {children}
        </>
      ) : (
        <>
          {cover && (
            <div className={styles.cover}>
              {cover}
              {onCover && named}
            </div>
          )}
          {!onCover && named}
          {children}
          <div className={styles.actions}>{actions}</div>
        </>
      )}
    </dialog>
  );
}
