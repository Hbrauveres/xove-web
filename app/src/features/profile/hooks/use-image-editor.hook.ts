import { useCallback, useEffect, useMemo, useState } from "react";
import { imageService } from "@services/image-service";
import type { ImageKind, RecentImage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { CROP_START, ZOOM_MAX } from "../constants/crop.constants";
import type { EditorPhoto, ImageSave } from "../types/image-editor.types";
import { cropOfView, openedAt, zoomWithin } from "../utils/crop-numbers.util";
import { editorState } from "../utils/editor-state.util";
import { failureText } from "../utils/failure-text.util";
import { usePhotoView } from "./use-photo-view.hook";
import { useRecentImages } from "./use-recent-images.hook";

/**
 * An image's editor, for the picture and the banner alike: it opens on the image in use, at its saved crop, with the
 * recent ones beside it. A recent one is loaded at its last crop, a chosen file at its middle. `toSave` says what Save
 * would send (only a crop, for an original already kept); `changed` whether there's anything to save. Nothing is
 * saved here: the editor's Save does it.
 */
export function useImageEditor(kind: ImageKind) {
  const recent = useRecentImages(kind);
  const [photo, setPhoto] = useState<EditorPhoto | null>(null);
  const photoView = usePhotoView(photo?.image ?? null, kind, photo?.start ?? CROP_START);

  const pick = useCallback(
    async (original: RecentImage) => {
      try {
        setPhoto(openedAt(await imageService.load(original.original), kind, original));
      } catch (e) {
        toastStore.show(failureText(e));
      }
    },
    [kind],
  );
  // Opening: once the list is read, the image in use comes in at its crop.
  const { opening } = recent;
  useEffect(() => {
    if (!opening) return;
    let current = true;
    imageService
      .load(opening.original)
      .then((image) => current && setPhoto(openedAt(image, kind, opening)))
      .catch((e: unknown) => current && toastStore.show(failureText(e)));
    return () => {
      current = false;
    };
  }, [opening, kind]);

  const choose = useCallback(async (file: File) => {
    try {
      setPhoto({ image: await imageService.open(file), start: CROP_START, from: { file } });
    } catch (e) {
      toastStore.show(failureText(e));
    }
  }, []);
  const forget = useCallback(
    async (code: string) => {
      await recent.forget(code);
      setPhoto((p) => (p && "original" in p.from && p.from.original.code === code ? null : p));
    },
    [recent],
  );
  const cleared = useCallback(async () => {
    setPhoto(null);
    await recent.refresh();
  }, [recent]);

  // A small photo stops zooming sooner: the crop never gets under what the API keeps.
  const zoomMax = photo ? zoomWithin(photo.image, kind, ZOOM_MAX) : ZOOM_MAX;
  const { shown, inUse, changed } = editorState(photo, recent.list, photoView.moved);
  const toSave = useCallback(async (): Promise<ImageSave | null> => {
    if (!photo) return null;
    const crop = cropOfView(photo.image, kind, photoView.view);
    if ("original" in photo.from) return { kind: "crop", original: photo.from.original.code, crop };
    return { kind: "upload", file: await imageService.forUpload(photo.from.file, photo.image), crop };
  }, [photo, kind, photoView.view]);

  return useMemo(
    () => ({ photo, photoView, recent, zoomMax, shown, inUse, changed, choose, pick, forget, cleared, toSave }),
    [photo, photoView, recent, zoomMax, shown, inUse, changed, choose, pick, forget, cleared, toSave],
  );
}
