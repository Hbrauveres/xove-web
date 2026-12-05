import { useCallback, useMemo, useState } from "react";
import { api, apiErrorMessage, type MyProfile } from "@services/xove-api-service";
import { SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { PieceEdit, ProfileCall, TextPiece } from "../../../types/my-profile.types";
import { pieceProblem, shownText, tidyPiece, withChange } from "../../../utils/profile-draft.util";

/**
 * The name or About, edited in place: one open at a time, starting from what shows. Its ✓ sends my
 * profile as the API last gave it with only that piece changed; a refusal keeps it open, said under it.
 */
export function usePieceEdit(mine: MyProfile | null, change: (call: ProfileCall) => Promise<MyProfile>): PieceEdit {
  const [open, setOpen] = useState<TextPiece | null>(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const edit = useCallback(
    (piece: TextPiece) => {
      if (!mine) return;
      setOpen(piece);
      setText(shownText(mine, piece));
      setError(null);
    },
    [mine],
  );
  const cancel = useCallback(() => {
    setOpen(null);
    setError(null);
  }, []);
  const canSave = !!mine && !!open && !saving && !pieceProblem(open, text, mine);
  const save = useCallback(async () => {
    if (!mine || !open || pieceProblem(open, text, mine)) return;
    if (tidyPiece(open, text) === shownText(mine, open)) {
      cancel();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await change((latest) => api.myProfile.save(withChange(latest, { [open]: text })));
      setOpen(null);
    } catch (e) {
      setError(apiErrorMessage(e, SAVE_FAILED));
    } finally {
      setSaving(false);
    }
  }, [mine, open, text, change, cancel]);
  return useMemo(
    () => ({ open, text, setText, saving, error, canSave, edit, cancel, save }),
    [open, text, saving, error, canSave, edit, cancel, save],
  );
}
