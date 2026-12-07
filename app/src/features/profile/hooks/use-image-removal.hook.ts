import { useCallback, useMemo, useState } from "react";
import { toastStore } from "@shared/stores/toast-store";
import { failureText } from "../utils/failure-text.util";

/**
 * Removing an editor's image, asked first in front of it: once removed, the editor is `cleared` and stays open,
 * empty. A failure is said in the toast. `removing` while it's under way; `confirm` is the question's Remove.
 */
export function useImageRemoval(onRemove: () => Promise<void>, cleared: () => Promise<void>) {
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const remove = useCallback(async () => {
    setAsking(false);
    setRemoving(true);
    try {
      await onRemove();
      await cleared();
    } catch (e) {
      toastStore.show(failureText(e));
    } finally {
      setRemoving(false);
    }
  }, [onRemove, cleared]);
  const ask = useCallback(() => setAsking(true), []);
  const keep = useCallback(() => setAsking(false), []);
  const confirm = useCallback(() => void remove(), [remove]);
  return useMemo(
    () => ({ asking, removing, ask, keep, remove, confirm }),
    [asking, removing, ask, keep, remove, confirm],
  );
}
