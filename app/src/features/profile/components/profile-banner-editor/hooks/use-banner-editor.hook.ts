import { useMemo, useRef } from "react";
import { useImageEditor } from "../../../hooks/use-image-editor.hook";
import { useImageRemoval } from "../../../hooks/use-image-removal.hook";
import type { ProfileBannerEditorProps } from "../types/profile-banner-editor.types";
import { coverPaint } from "../utils/cover-paint.util";
import { bannerSteps, canSave } from "../utils/save-steps.util";
import { useBannerDraft } from "./use-banner-draft.hook";
import { useEditorSave } from "./use-editor-save.hook";

/**
 * The banner editor's state: the colours' draft, the image editor, Remove asked first, Save and Cancel. Cancel and
 * Escape close only the question while it's open.
 */
export function useBannerEditor({ source, onSave, onRemove, onClose, random }: ProfileBannerEditorProps) {
  const edit = useBannerDraft(source, random);
  const { draft } = edit;
  const image = useImageEditor("banner");
  const removal = useImageRemoval(onRemove, image.cleared);
  // The blend is computed once per change of the draft, not on every render.
  const paint = useMemo(() => coverPaint(draft), [draft]);
  const saving = useEditorSave(onSave, onClose);
  const chooser = useRef<HTMLInputElement>(null);
  return {
    edit,
    draft,
    image,
    removal,
    paint,
    chooser,
    onImage: draft.tab === "image",
    busy: saving.busy || removal.removing,
    canSave: canSave(draft, !!image.photo),
    choose: () => chooser.current?.click(),
    pick: (file: File) => void image.choose(file),
    save: () => void saving.save(() => bannerSteps(draft, image)),
    cancel: removal.asking ? removal.keep : saving.cancel,
  };
}
