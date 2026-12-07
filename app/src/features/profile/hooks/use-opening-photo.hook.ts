import { useCallback, useEffect, useRef, useState } from "react";
import { imageService } from "@services/image-service";
import type { ImageKind, RecentImage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import type { EditorPhoto } from "../types/image-editor.types";
import { openedAt } from "../utils/crop-numbers.util";
import { failureText } from "../utils/failure-text.util";

/**
 * An image editor's opening: the image in use loaded at its crop and handed to `show`. `settled` once it came, failed,
 * or the person acted first (`actNow`, called by every act that sets the photo): a late opening then never takes the
 * place of their photo.
 */
export function useOpeningPhoto(opening: RecentImage | null, kind: ImageKind, show: (photo: EditorPhoto) => void) {
  const [settled, setSettled] = useState(false);
  // Read only in the load's callbacks, never while drawing.
  const acted = useRef(false);
  const actNow = useCallback(() => {
    acted.current = true;
    setSettled(true);
  }, []);
  useEffect(() => {
    if (!opening) return;
    let current = true;
    imageService
      .load(opening.original)
      .then((image) => {
        if (current && !acted.current) show(openedAt(image, kind, opening));
      })
      .catch((e: unknown) => current && toastStore.show(failureText(e)))
      .finally(() => current && setSettled(true));
    return () => {
      current = false;
    };
  }, [opening, kind, show]);
  return { settled, actNow };
}
