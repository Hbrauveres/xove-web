import { VideoPreset, VideoQuality, type TrackPublishOptions, type VideoCaptureOptions } from "livekit-client";
import { appConfig, nearestQuality } from "@services/app-config-service";
import type { StreamKind, StreamMode, StreamQuality } from "@services/xove-api-service";
import { offeredPresets } from "@services/media-devices-service";
import type { StreamPreset } from "@services/media-devices-service";
import type { VoicePrefs } from "@services/preferences-service";

/**
 * How screens and cameras are sent. LiveKit's defaults are tuned for slides and voice calls
 * (15 fps, sharpness first, voice filters on the sound); these are tuned for games and videos.
 */

/** The content hint for a mode: how the browser encodes the picture. */
export const contentHintOf = (mode: StreamMode) => (mode === "smooth" ? "motion" : "detail");

/** How the browser trades quality when the connection is tight, for a mode. */
export const degradationOf = (mode: StreamMode): RTCDegradationPreference =>
  mode === "smooth" ? "maintain-framerate" : "maintain-resolution";

/** The lower layers under a stream's best one, as LiveKit's simulcast layers. */
const layersUnder = (presets: readonly StreamPreset[]) =>
  presets.slice(1).map((l) => new VideoPreset(l.width, l.height, l.maxBitrate, l.fps));

/** Copies only when there's more than one quality: asked for copies with none listed, LiveKit adds its own. */
const hasCopies = (presets: readonly StreamPreset[]) => presets.length > 1;

/**
 * How the screen is sent: VP9 (VP8 where the browser can't), always with one copy per offered
 * quality. The sharer's chosen quality is a cap on top of that (`capOf`), so it can
 * go up or down while sharing, with no reload.
 */
export function screenPublishOptions(mode: StreamMode): TrackPublishOptions {
  const presets = offeredPresets("screen");
  const best = presets[0];
  return {
    videoCodec: "vp9",
    backupCodec: { codec: "vp8" },
    // VP9 as real copies, so a viewer gets exactly an offered quality. No temporal layers ("L1T1"):
    // with three of them the smaller copy was sent at a few frames a second and the sharer's
    // bitrate stayed low for good.
    simulcast: hasCopies(presets),
    scalabilityMode: "L1T1",
    screenShareEncoding: { maxBitrate: best.maxBitrate, maxFramerate: best.fps },
    screenShareSimulcastLayers: layersUnder(presets),
    // Smooth: lower the resolution before the frame rate. Sharp: the other way round.
    degradationPreference: degradationOf(mode),
    // Stereo at music quality, and no silence skipping (it chops quiet moments).
    audioPreset: { maxBitrate: 128_000 },
    forceStereo: true,
    dtx: false,
  };
}

/**
 * What the browser asks the camera for: 720p at 30 fps (the mode's content hint is set on the
 * track when it's sent). `ideal`: when the camera picked is gone, the browser uses another.
 */
export function cameraCaptureOptions(deviceId?: string | null): VideoCaptureOptions {
  const best = offeredPresets("camera")[0];
  return {
    resolution: { width: best.width, height: best.height, frameRate: best.fps },
    ...(deviceId ? { deviceId: { ideal: deviceId } } : {}),
  };
}

/** How my voice is captured: the mic picked and the browser's processing. */
export function micCaptureOptions(prefs: VoicePrefs) {
  return {
    ...(prefs.micId ? { deviceId: { ideal: prefs.micId } } : {}),
    echoCancellation: prefs.echoCancellation,
    noiseSuppression: prefs.noiseSuppression,
    autoGainControl: prefs.autoGainControl,
    // Only Chrome knows it yet; the others ignore it.
    voiceIsolation: prefs.voiceIsolation,
  };
}

/** How a camera is sent: like a screen (VP9, VP8 fallback), one copy per offered quality. */
export function cameraPublishOptions(mode: StreamMode): TrackPublishOptions {
  const presets = offeredPresets("camera");
  const best = presets[0];
  return {
    videoCodec: "vp9",
    backupCodec: { codec: "vp8" },
    simulcast: hasCopies(presets),
    scalabilityMode: "L1T3",
    videoEncoding: { maxBitrate: best.maxBitrate, maxFramerate: best.fps },
    videoSimulcastLayers: layersUnder(presets),
    degradationPreference: degradationOf(mode),
  };
}

/**
 * The highest layer to send for a chosen quality. LiveKit counts layers from the lowest, so with two
 * copies the smaller one is LOW; the best one is always HIGH, which sends them all.
 */
export function capOf(kind: StreamKind, quality: StreamQuality): VideoQuality {
  const offered = appConfig.qualities(kind);
  const at = offered.findIndex((q) => q.id === nearestQuality(quality, offered));
  if (at === 0) return VideoQuality.HIGH;
  return at === offered.length - 1 ? VideoQuality.LOW : VideoQuality.MEDIUM;
}
