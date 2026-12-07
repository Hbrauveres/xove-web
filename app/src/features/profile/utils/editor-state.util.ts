import type { RecentImage } from "@services/xove-api-service";
import type { EditorPhoto } from "../types/image-editor.types";

/**
 * What an image editor shows of its state: which recent one is in it (`shown`, ringed), whether one is in use (so
 * there's something to remove), and whether there's anything to save: a new file, another original, or the one in
 * use `moved`.
 */
export function editorState(photo: EditorPhoto | null, list: RecentImage[] | null, moved: boolean) {
  const original = photo && "original" in photo.from ? photo.from.original : null;
  return {
    shown: original?.code ?? null,
    inUse: list?.some((r) => r.inUse) ?? false,
    changed: !!photo && (!original || !original.inUse || moved),
  };
}
