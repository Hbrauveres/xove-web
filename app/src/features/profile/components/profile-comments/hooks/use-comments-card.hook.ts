import { useCallback, useMemo, useRef, useState } from "react";
import type { ProfileComment } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { useCommentBoxes } from "./use-comment-boxes.hook";
import { useProfileComments } from "./use-profile-comments.hook";

/**
 * The Comments card's moments: its two boxes (writing, answering), asking to delete one, turning
 * them off or on, and what went wrong last. Turning shows the state asked for at once, while the API saves it; a
 * refusal brings back the API's and says why in a toast. One save at a time: a flip made while one is on its way is
 * sent when it's answered, so the last flip is the one saved.
 */
export function useCommentsCard(code: string) {
  const { state, add, remove, turn: turnTo } = useProfileComments(code);
  const boxes = useCommentBoxes({ add });
  const { closeBoth } = boxes;
  const [deleting, setDeleting] = useState<ProfileComment | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The state asked for, while the API saves it.
  const [asked, setAsked] = useState<boolean | null>(null);
  const on = asked ?? (state.status === "ready" && state.comments.on);
  // The last state asked for, and whether a save is on its way.
  const wanted = useRef(false);
  const saving = useRef(false);
  // The comments to show: none while they're off, loading or unreachable.
  const shown = on && state.status === "ready" ? state.comments : null;

  const cancelDelete = useCallback(() => setDeleting(null), []);
  const confirmDelete = useCallback(async () => {
    setDeleting(null);
    if (deleting) setError(await remove(deleting.code));
  }, [deleting, remove]);
  const turn = useCallback(async () => {
    wanted.current = !on;
    setAsked(!on);
    closeBoth();
    if (saving.current) return;
    saving.current = true;
    let sent;
    let refused;
    do {
      sent = wanted.current;
      refused = await turnTo(sent);
    } while (!refused && wanted.current !== sent);
    saving.current = false;
    setAsked(null);
    if (refused) toastStore.show(refused);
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
