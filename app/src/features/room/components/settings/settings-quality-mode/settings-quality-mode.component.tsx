import { ControlLabel } from "@shared/components/control-label";
import { Segmented } from "@shared/components/segmented";
import { offeredPresets } from "@services/media-devices-service";
import { FPS, type FrameRate, type StreamMode, type StreamQuality } from "@services/xove-api-service";
import { FRAME_RATE_OPTIONS } from "./constants/frame-rates.constants";
import { MODE_OPTIONS } from "./constants/stream-modes.constants";
import styles from "./settings-quality-mode.component.module.css";
import type { SettingsQualityModeProps } from "./types/settings-quality-mode.types";

/** A stream's quality and mode, the pair both stream tabs end with. Each change applies at once. */
export function SettingsQualityMode({ kind, prefs, onChange, busy = false }: SettingsQualityModeProps) {
  const qualities = offeredPresets(kind).map((q) => ({ value: q.id, label: q.id }));
  const name = kind === "camera" ? "Camera" : "Screen";
  return (
    <>
      {/* A choice with one option isn't a choice. */}
      {qualities.length > 1 && (
        <div className={styles.group}>
          <ControlLabel>Quality</ControlLabel>
          <Segmented<StreamQuality>
            label={`${name} quality`}
            options={qualities}
            value={prefs.quality}
            disabled={busy}
            onChange={(quality) => onChange({ ...prefs, quality })}
          />
        </div>
      )}
      {kind === "screen" && (
        <div className={styles.group}>
          <ControlLabel>Frame rate</ControlLabel>
          <Segmented<`${FrameRate}`>
            label="Screen frame rate"
            options={FRAME_RATE_OPTIONS}
            value={`${prefs.fps ?? FPS.standard}`}
            disabled={busy}
            onChange={(rate) => onChange({ ...prefs, fps: rate === `${FPS.high}` ? FPS.high : FPS.standard })}
          />
        </div>
      )}
      <div className={styles.group}>
        <ControlLabel>Mode</ControlLabel>
        <Segmented<StreamMode>
          label={`${name} mode`}
          options={MODE_OPTIONS}
          value={prefs.mode}
          disabled={busy}
          onChange={(mode) => onChange({ ...prefs, mode })}
        />
      </div>
    </>
  );
}
