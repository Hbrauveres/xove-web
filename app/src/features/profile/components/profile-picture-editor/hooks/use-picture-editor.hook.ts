import { useCallback, useMemo, useState } from "react";
import { toastStore } from "@shared/stores/toast-store";
import { useImageEditor } from "../../../hooks/use-image-editor.hook";
import { useImageRemoval } from "../../../hooks/use-image-removal.hook";
import { failureText } from "../../../utils/failure-text.util";
import type { PictureEditorCalls } from "../types/profile-picture-editor.types";

/**
 * The picture's editor: the image editor's state, Save (it closes once kept), and Remove, asked first in front of it.
 * A failure is said in the toast and it stays. While saving or removing, Cancel and Escape wait; while the question
 * is open, they close only the question.
 */
export function usePictureEditor({ onSave, onRemove, onClose }: PictureEditorCalls) {
  const editor = useImageEditor("picture");
  const removal = useImageRemoval(onRemove, editor.cleared);
  const [saving, setSaving] = useState(false);
  const { toSave } = editor;
  const save = useCallback(async () => {
    setSaving(true);
    try {
      const step = await toSave();
      if (step) {
        await onSave(step);
        onClose();
      }
    } catch (e) {
      toastStore.show(failureText(e));
    } finally {
      setSaving(false);
    }
  }, [toSave, onSave, onClose]);
  const busy = saving || removal.removing;
  const { asking, keep } = removal;
  const cancel = useCallback(() => {
    if (busy) return;
    if (asking) keep();
    else onClose();
  }, [busy, asking, keep, onClose]);
  return useMemo(() => ({ editor, removal, busy, save, cancel }), [editor, removal, busy, save, cancel]);
}
