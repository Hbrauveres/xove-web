import { type KeyboardEvent, type SyntheticEvent, useCallback, useEffect, useId, useRef } from "react";
import { LayerBar } from "@shared/components/layer-bar";
import styles from "./modal.component.module.css";
import type { ModalProps } from "./types/modal.types";
import { passRef } from "./utils/pass-ref.util";
import { tabCycle } from "./utils/tab-cycle.util";

/**
 * A window over everything: the browser's own modal dialog, so the page behind is out of reach.
 * Tab goes round its controls; Escape asks its holder (`onCancel`), only the top window's: one
 * opened inside another (a window over a layer) closes alone. Its heading names it, its
 * buttons sit at its foot. As a layer, it's a whole screen over the room, the room
 * dimmed behind it with no blur (a blur over a playing video costs work on every frame); its
 * heading sits in a bar floating at its top, after the back arrow.
 */
export function Modal({ title, children, onCancel, actions, describedBy, keepOpen, size = "md", ref }: ModalProps) {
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
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Tab") return;
    const next = tabCycle(e.currentTarget, document.activeElement, e.shiftKey);
    if (!next) return;
    e.preventDefault();
    next.focus();
  };
  // React passes a window's cancel and close up to the windows around it: each answers only its own.
  const onDialogCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    onCancel();
  };
  const onDialogClose = (e: SyntheticEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return;
    const still = layer || keepOpen;
    if (still && e.currentTarget.isConnected) e.currentTarget.showModal();
  };
  return (
    <dialog
      ref={setDialog}
      className={`${styles.window} ${styles[size]}`}
      data-scroll={layer ? "slim" : undefined}
      aria-modal="true"
      aria-labelledby={heading}
      aria-describedby={describedBy}
      onKeyDown={onKeyDown}
      onCancel={onDialogCancel}
      onClose={onDialogClose}
    >
      {layer ? (
        <>
          <LayerBar headingId={heading} title={title} onBack={onCancel} />
          {children}
        </>
      ) : (
        <>
          <h2 id={heading} className={styles.title}>
            {title}
          </h2>
          {children}
          <div className={styles.actions}>{actions}</div>
        </>
      )}
    </dialog>
  );
}
