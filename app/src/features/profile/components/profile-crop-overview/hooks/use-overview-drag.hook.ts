import { type PointerEvent, useMemo, useRef } from "react";
import { CROP_SIZE, OVERVIEW_SIZE } from "../../../constants/crop.constants";
import type { CropView, DragPoint } from "../../../types/crop.types";
import { grabOf, pointIn, viewAt } from "../utils/crop-overview.util";

/**
 * Moving the banner from its overview: pressing anywhere puts the kept window there; dragging the window carries it
 * from where it was held. `onPlace` keeps it inside the photo.
 */
export function useOverviewDrag(image: ImageBitmap, view: CropView, onPlace: (view: CropView) => void) {
  const grab = useRef<DragPoint | null>(null);
  return useMemo(() => {
    const place = { image, frame: CROP_SIZE.banner, view, box: OVERVIEW_SIZE };
    const at = (e: PointerEvent<HTMLElement>) =>
      pointIn(OVERVIEW_SIZE, e.currentTarget.getBoundingClientRect(), { x: e.clientX, y: e.clientY });
    return {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        const point = at(e);
        grab.current = grabOf(place, point);
        onPlace(viewAt(place, point, grab.current));
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (grab.current) onPlace(viewAt(place, at(e), grab.current));
      },
      onPointerUp: () => {
        grab.current = null;
      },
    };
  }, [image, view, onPlace]);
}
