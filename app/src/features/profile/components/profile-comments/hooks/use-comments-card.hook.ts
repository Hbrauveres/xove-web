import { useCallback, useMemo, useState } from "react";
import type { ProfileComment } from "@services/xove-api-service";
import { useCommentBoxes } from "./use-comment-boxes.hook";
import { useProfileComments } from "./use-profile-comments.hook";

/**
 * The Comments card's moments: its two boxes (writing, answering), asking to delete one, turning
 * them off or on, and what went wrong last.
 */
export function useCommentsCard(code: string) {
  const { state, add, remove, turn: turnTo } = useProfileComments(code);
  const boxes = useCommentBoxes({ add });
  const { closeBoth } = boxes;
  const [deleting, setDeleting] = useState<ProfileComment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const on = state.status === "ready" && state.comments.on;
  // The comments to show: none while they're off, loading or unreachable.
  const shown = on && state.status === "ready" ? state.comments : null;

  const cancelDelete = useCallback(() => setDeleting(null), []);
  const confirmDelete = useCallback(async () => {
    setDeleting(null);
    if (deleting) setError(await remove(deleting.code));
  }, [deleting, remove]);
  const turn = useCallback(async () => {
    setError(await turnTo(!on));
    closeBoth();
  }, [on, turnTo, closeBoth]);

  return useMemo(
    () => ({
      ...boxes,
      state,
      on,
      shown,
      /** The plain count beside the title; none while they're off. */
      count: shown?.count ?? 0,
      /** The "…" with the section's options shows on my own once they're read. */
      read: state.status === "ready",
      deleting,
      error,
      askDelete: setDeleting,
      cancelDelete,
      confirmDelete,
      turn,
    }),
    [boxes, state, on, shown, deleting, error, cancelDelete, confirmDelete, turn],
  );
}
