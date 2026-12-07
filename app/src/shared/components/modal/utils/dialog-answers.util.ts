import type { SyntheticEvent } from "react";

/**
 * A window's answers to the browser's cancel (Escape) and close. React passes them up to the windows around it, so
 * each answers only its own: cancel asks its holder; a close while it's still wanted (a layer, or `keepOpen`) opens it
 * again.
 */
export function dialogAnswers(onCancel: () => void, wanted: { layer: boolean; keepOpen?: boolean | undefined }) {
  const reopen = wanted.layer || !!wanted.keepOpen;
  return {
    onCancel: (e: SyntheticEvent<HTMLDialogElement>) => {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      onCancel();
    },
    onClose: (e: SyntheticEvent<HTMLDialogElement>) => {
      const mine = e.target === e.currentTarget;
      if (mine && reopen && e.currentTarget.isConnected) e.currentTarget.showModal();
    },
  };
}
