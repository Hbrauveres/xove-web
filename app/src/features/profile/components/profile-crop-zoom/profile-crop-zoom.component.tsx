import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { Slider } from "@shared/components/slider";
import { WHEEL_STEP, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from "../../constants/crop.constants";
import styles from "./profile-crop-zoom.component.module.css";
import { ZOOM_COPY } from "./constants/profile-crop-zoom.constants";
import type { ProfileCropZoomProps } from "./types/profile-crop-zoom.types";
import { zoomText } from "./utils/zoom-text.util";

/**
 * A crop's zoom, a full-width row: a magnifier with a minus, the slider, one with a plus, and how far it's zoomed.
 * With no photo it's there, greyed, so the editor keeps its shape.
 */
export function ProfileCropZoom({ zoom, onZoom, max = ZOOM_MAX, disabled }: ProfileCropZoomProps) {
  return (
    <div className={styles.zoom}>
      <IconButton
        variant="close"
        aria-label={ZOOM_COPY.out}
        disabled={disabled}
        onClick={() => onZoom(zoom - WHEEL_STEP)}
      >
        <Icon name="zoomOut" />
      </IconButton>
      <Slider
        aria-label={ZOOM_COPY.zoom}
        min={ZOOM_MIN}
        max={max}
        disabled={disabled}
        step={ZOOM_STEP}
        value={zoom}
        onChange={(e) => onZoom(Number(e.target.value))}
      />
      <IconButton
        variant="close"
        aria-label={ZOOM_COPY.in}
        disabled={disabled}
        onClick={() => onZoom(zoom + WHEEL_STEP)}
      >
        <Icon name="zoomIn" />
      </IconButton>
      <output className={styles.amount}>{zoomText(zoom)}</output>
    </div>
  );
}
