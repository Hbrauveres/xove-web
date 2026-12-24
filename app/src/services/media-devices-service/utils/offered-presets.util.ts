import { appConfig } from "@services/app-config-service";
import type { StreamKind } from "@services/xove-api-service";
import { QUALITY_SIZES } from "../constants/devices.constants";
import type { StreamPreset } from "../types/devices.types";

/** The qualities offered for a screen or a camera, best first, with their sizes and bitrates. */
export function offeredPresets(kind: StreamKind): [StreamPreset, ...StreamPreset[]] {
  const preset = (q: { id: StreamPreset["id"]; maxBitrate: number }) => ({ ...QUALITY_SIZES[q.id], ...q });
  const [best, ...rest] = appConfig.qualities(kind);
  return [preset(best), ...rest.map(preset)];
}
