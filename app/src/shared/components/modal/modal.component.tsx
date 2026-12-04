import { type KeyboardEvent, type SyntheticEvent, useEffect, useId, useRef } from "react";
import styles from "./modal.component.module.css";
import type { ModalProps } from "./types/modal.types";
import { tabCycle } from "./utils/tab-cycle.util";

/**
 * A window over everything: the browser's own modal dialog, so the page behind is out of reach.
 * Tab goes round its controls; Escape asks its holder (`onCancel`). Its heading names it, its
 * buttons sit at its foot.
 */
export function Modal({ title, children, actions, onCancel, describedBy, keepOpen = false, size = "md" }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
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
  const onDialogCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    onCancel();
  };
  const onDialogClose = (e: SyntheticEvent<HTMLDialogElement>) => {
    if (keepOpen && e.currentTarget.isConnected) e.currentTarget.showModal();
  };
  return (
    <dialog
      ref={dialog}
      className={`${styles.window} ${styles[size]}`}
      aria-modal="true"
      aria-labelledby={heading}
      aria-describedby={describedBy}
      onKeyDown={onKeyDown}
      onCancel={onDialogCancel}
      onClose={onDialogClose}
    >
      <h2 id={heading} className={styles.title}>
        {title}
      </h2>
      {children}
      <div className={styles.actions}>{actions}</div>
    </dialog>
  );
}
