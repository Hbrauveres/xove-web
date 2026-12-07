import { useCallback, useMemo, useState } from "react";
import { apiErrorMessage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { SaveStep } from "../../../types/banner-draft.types";

/**
 * The editor's Save and Cancel: Save works out its steps, makes them and closes; a refusal is said in the toast and
 * the editor stays, ready to try again. While saving, Cancel waits.
 */
export function useEditorSave(onSave: (steps: SaveStep[]) => Promise<void>, onClose: () => void) {
  const [busy, setBusy] = useState(false);
  const save = useCallback(
    async (steps: () => Promise<SaveStep[]>) => {
      setBusy(true);
      try {
        await onSave(await steps());
        onClose();
      } catch (e) {
        toastStore.show(apiErrorMessage(e, SAVE_FAILED));
        setBusy(false);
      }
    },
    [onSave, onClose],
  );
  const cancel = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  return useMemo(() => ({ busy, save, cancel }), [busy, save, cancel]);
}
