import { useState } from "react";
import { apiErrorMessage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { BannerDraft, SaveStep } from "../../../types/banner-draft.types";
import { saveSteps } from "../utils/save-steps.util";

/**
 * The editor's Save and Cancel: Save makes its steps and closes; a refusal is said in the toast and the editor
 * stays, ready to try again. While saving, Cancel waits.
 */
export function useEditorSave(hadPicture: boolean, onSave: (steps: SaveStep[]) => Promise<void>, onClose: () => void) {
  const [busy, setBusy] = useState(false);
  const save = async (draft: BannerDraft) => {
    setBusy(true);
    try {
      await onSave(saveSteps(draft, hadPicture));
      onClose();
    } catch (e) {
      toastStore.show(apiErrorMessage(e, SAVE_FAILED));
      setBusy(false);
    }
  };
  const cancel = () => {
    if (!busy) onClose();
  };
  return { busy, save, cancel };
}
