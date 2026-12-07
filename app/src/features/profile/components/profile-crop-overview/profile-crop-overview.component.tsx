import { useEffect, useRef } from "react";
import { CROP_SIZE, OVERVIEW_SIZE } from "../../constants/crop.constants";
import { fitIn, keptWindow } from "./utils/crop-overview.util";
import { useOverviewDrag } from "./hooks/use-overview-drag.hook";
import styles from "./profile-crop-overview.component.module.css";
import type { ProfileCropOverviewProps } from "./types/profile-crop-overview.types";

/**
 * The banner's preview: the whole photo, small, the part the cover keeps a bright window with a white edge and the
 * rest dimmed, so what a zoom or a drag cuts is always seen. Dragging the window, or pressing anywhere, moves it.
 */
export function ProfileCropOverview({ image, view, onPlace }: ProfileCropOverviewProps) {
  const drag = useOverviewDrag(image, view, onPlace);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const draw = canvas.current?.getContext("2d");
    if (!draw) return;
    const at = fitIn(image, OVERVIEW_SIZE);
    draw.clearRect(0, 0, OVERVIEW_SIZE.width, OVERVIEW_SIZE.height);
    draw.drawImage(image, at.x, at.y, at.width, at.height);
  }, [image]);
  const kept = keptWindow(image, CROP_SIZE.banner, view, OVERVIEW_SIZE);
  return (
    <div
      className={styles.overview}
      data-overview
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerUp}
    >
      <canvas
        ref={canvas}
        className={styles.image}
        aria-hidden="true"
        width={OVERVIEW_SIZE.width}
        height={OVERVIEW_SIZE.height}
      />
      <span
        className={styles.kept}
        data-kept
        style={{ left: `${kept.x}%`, top: `${kept.y}%`, width: `${kept.width}%`, height: `${kept.height}%` }}
      />
    </div>
  );
}
