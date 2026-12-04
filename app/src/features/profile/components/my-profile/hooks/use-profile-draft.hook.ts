import { useState } from "react";
import { api, apiErrorMessage, type MyProfile } from "@services/xove-api-service";
import { SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { ProfileCall, ProfileDraft } from "../../../types/my-profile.types";
import { draftOf, draftProblem, keptDraft } from "../../../utils/profile-draft.util";

/**
 * Edit mode: a draft of the name, About and accounts, kept only by Save; Cancel drops it. Save
 * isn't offered while the draft breaks a rule, and the API's refusal is said under the form.
 */
export function useProfileDraft(mine: MyProfile | null, change: (call: ProfileCall) => Promise<MyProfile>) {
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const edit = () => {
    if (!mine) return;
    setDraft(draftOf(mine.profile));
    setError(null);
  };
  const cancel = () => {
    setDraft(null);
    setError(null);
  };
  const save = async () => {
    if (!draft || draftProblem(draft, mine)) return;
    setSaving(true);
    setError(null);
    try {
      await change(() => api.myProfile.save(keptDraft(draft)));
      setDraft(null);
    } catch (e) {
      setError(apiErrorMessage(e, SAVE_FAILED));
    } finally {
      setSaving(false);
    }
  };
  return { draft, setDraft, saving, error, edit, cancel, save };
}
