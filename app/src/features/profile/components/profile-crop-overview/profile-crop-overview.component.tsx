import { useEffect, useRef } from "react";
import { CROP_SIZE, OVERVIEW_SIZE } from "../../constants/crop.constants";
import { fitIn, keptWindow } from "./utils/crop-overview.util";
import styles from "./profile-crop-overview.component.module.css";
import type { ProfileCropOverviewProps } from "./types/profile-crop-overview.types";

/**
 * The banner crop's overview: the whole image, small, with the part the cover keeps clear and outlined and the
 * rest dimmed, so what a zoom or a drag cuts is always seen. The cover itself is the crop; this only shows.
 */
export function ProfileCropOverview({ image, view }: ProfileCropOverviewProps) {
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
    <div className={styles.overview} aria-hidden="true">
      <canvas ref={canvas} className={styles.image} width={OVERVIEW_SIZE.width} height={OVERVIEW_SIZE.height} />
      <span
        className={styles.kept}
        data-kept
        style={{ left: `${kept.x}%`, top: `${kept.y}%`, width: `${kept.width}%`, height: `${kept.height}%` }}
      />
    </div>
  );
}
