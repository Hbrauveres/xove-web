import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useImageEditor } from "../../../hooks/use-image-editor.hook";
import { useImageRemoval } from "../../../hooks/use-image-removal.hook";
import type { BannerEditorState } from "../types/profile-banner-editor.types";
import { coverPaint } from "../utils/cover-paint.util";
import { bannerSteps, canSave } from "../utils/save-steps.util";
import { useBannerDraft } from "./use-banner-draft.hook";
import { useEditorSave } from "./use-editor-save.hook";

/**
 * The banner editor's state: the colours' draft, the image editor, Remove asked first, Save and Cancel. Save waits
 * for a change since it opened. Cancel and Escape close only the question while it's open, and wait while a removal
 * is under way. Its look is told as it changes, for the step's glow.
 */
export function useBannerEditor({ source, onSave, onRemove, onClose, onLook, random }: BannerEditorState) {
  const edit = useBannerDraft(source, random);
  const { draft } = edit;
  const [start] = useState(draft);
  const image = useImageEditor("banner");
  const removal = useImageRemoval(onRemove, image.cleared);
  // The blend is computed once per change of the draft, not on every render.
  const paint = useMemo(() => coverPaint(draft), [draft]);
  useEffect(() => onLook?.(draft.tab === "image" ? null : paint), [onLook, draft.tab, paint]);
  const saving = useEditorSave(onSave, onClose);
  const chooser = useRef<HTMLInputElement>(null);
  const busy = saving.busy || removal.removing;
  const choose = useCallback(() => chooser.current?.click(), []);
  const pick = useCallback((file: File) => void image.choose(file), [image]);
  const save = useCallback(() => void saving.save(() => bannerSteps(draft, image)), [saving, draft, image]);
  const cancel = useCallback(() => {
    if (removal.asking) removal.keep();
    else if (!busy) saving.cancel();
  }, [removal, busy, saving]);
  const shown = !!image.photo;
  const savable = canSave(draft, start, { shown, changed: image.changed });
  return useMemo(
    () => ({
      edit,
      draft,
      image,
      removal,
      paint,
      chooser,
      onImage: draft.tab === "image",
      busy,
      canSave: savable,
      choose,
      pick,
      save,
      cancel,
    }),
    [edit, draft, image, removal, paint, busy, savable, choose, pick, save, cancel],
  );
}
