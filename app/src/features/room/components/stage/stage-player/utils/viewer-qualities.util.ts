import { appConfig, nearestQuality } from "@services/app-config-service";
import type { StreamQuality } from "@services/xove-api-service";
import { offeredPresets } from "@services/media-devices-service";

/**
 * The qualities a viewer can receive for a screen whose top layer is `height` pixels
 * tall: the sharer's quality and the ones below it, never above (Auto asks for no more). A screen that
 * isn't 16:9 comes out a bit shorter than its preset, so it counts as the preset
 * just above.
 */
export function viewerQualities(height: number, layers?: number, cap?: StreamQuality): StreamQuality[] {
  const presets = offeredPresets("screen");
  const top = presets.findLast((q) => height <= q.height) ?? presets[0];
  // The sharer's chosen quality caps what anyone can pick (it can change while sharing).
  const capped = cap && nearestQuality(cap, appConfig.qualities("screen"));
  const capHeight = presets.find((q) => q.id === capped)?.height ?? top.height;
  const offered = presets.filter((q) => q.height <= Math.min(top.height, capHeight)).map((q) => q.id);
  // Firefox and Safari sharers send one quality only: picking a lower one would change nothing.
  return layers === 1 ? offered.slice(0, 1) : offered;
}
