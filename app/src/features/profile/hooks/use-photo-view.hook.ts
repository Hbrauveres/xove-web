import { type WheelEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { ImageKind } from "@services/xove-api-service";
import { CROP_SIZE, STAGE_SIZE } from "../constants/crop.constants";
import type { CropView, HeldPhoto } from "../types/crop.types";
import { clampView } from "../utils/crop-rect.util";
import { zoomWithin } from "../utils/crop-numbers.util";
import { stagePlace } from "../utils/stage-place.util";
import { wheelZoom } from "../utils/wheel-zoom.util";
import { usePhotoDrag } from "./use-photo-drag.hook";

/**
 * The photo in an editor's photo area: drawn larger than the kept part, so what's past it shows, with dark beside a
 * narrow photo. Dragging (or the arrow keys) moves it, the zoom bar and the wheel zoom it; it always covers the kept
 * part. A photo opens at `start` (where it was saved); `moved` says whether it changed since. `drawOn` takes the
 * canvas to draw on, as its `ref`.
 */
export function usePhotoView(image: ImageBitmap | null, kind: ImageKind, start: CropView) {
  // The canvas as it's put on the page: a photo area shown again (back on its tab) is drawn again.
  const [canvas, drawOn] = useState<HTMLCanvasElement | null>(null);
  const [held, setHeld] = useState<HeldPhoto>({ image, view: start, moved: false });
  const current = held.image === image ? held : { image, view: start, moved: false };
  const { view, moved } = current;
  const frame = CROP_SIZE[kind];
  const change = useCallback(
    (next: (v: CropView) => CropView) =>
      setHeld((h) => {
        const from = h.image === image ? h.view : start;
        if (!image) return { image, view: from, moved: false };
        const wanted = next(from);
        const kept = clampView(image, frame, { ...wanted, zoom: zoomWithin(image, kind, wanted.zoom) });
        return { image, view: kept, moved: true };
      }),
    [image, start, frame, kind],
  );

  useEffect(() => {
    const draw = canvas?.getContext("2d");
    if (!draw) return;
    const stage = STAGE_SIZE[kind];
    draw.clearRect(0, 0, stage.width, stage.height);
    if (!image) return;
    const at = stagePlace(image, frame, stage, view);
    draw.drawImage(image, at.x, at.y, at.width, at.height);
  }, [canvas, image, kind, frame, view]);

  const drag = usePhotoDrag(change, kind);

  return useMemo(
    () => ({
      drawOn,
      view,
      moved,
      zoom: (to: number) => change((v) => ({ ...v, zoom: to })),
      place: (to: CropView) => change(() => to),
      onWheel: (e: WheelEvent<Element>) => change((v) => ({ ...v, zoom: wheelZoom(v.zoom, e) })),
      ...drag,
    }),
    [view, moved, change, drag],
  );
}
