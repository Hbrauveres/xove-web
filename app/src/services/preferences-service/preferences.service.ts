import { appConfig, nearestQuality } from "@services/app-config-service";
import { FPS, type StreamKind, type StreamSettings } from "@services/xove-api-service";
import {
  ADMIN_VIEW_KEY,
  AMBILIGHT_KEYS,
  CAMERA_DEVICE_KEY,
  DEFAULT_AMBILIGHT,
  DEFAULT_HEARING,
  DEFAULT_STREAM_MODE,
  DEFAULT_VOICE,
  FRAME_RATE_KEY,
  HEARING_KEYS,
  MIC_DEVICE_KEY,
  MIC_PROCESSING_KEY,
  PROFILE_INVITE_KEY,
  STREAM_KEYS,
  SAVABLE_QUALITIES,
} from "./constants/preferences.constants";
import type { AmbilightPrefs, HearingOf, HearingPrefs, VoiceFlag, VoicePrefs } from "./types/preferences.types";
import { between0and1, isMode, processingFrom } from "./utils/preference-values.util";
import { readStored, writeStored } from "./storage.service";

/** Choices each browser remembers for next time. Anything odd in the storage gives the default. */

/** How I send my screen and my camera, as remembered. */
export function loadAllStreamSettings(): Record<StreamKind, StreamSettings> {
  return { screen: loadStreamSettings("screen"), camera: loadStreamSettings("camera") };
}

/** The quality and mode I send a screen or a camera with. */
export function loadStreamSettings(kind: StreamKind): StreamSettings {
  const quality = readStored(STREAM_KEYS[kind].quality);
  const mode = readStored(STREAM_KEYS[kind].mode);
  const saved = SAVABLE_QUALITIES[kind].find((q) => q === quality);
  const offered = appConfig.qualities(kind);
  return {
    // A saved quality that isn't offered becomes the nearest one that is.
    quality: nearestQuality(saved ?? offered[0].id, offered),
    mode: isMode(mode) ? mode : DEFAULT_STREAM_MODE,
    ...(kind === "screen" && readStored(FRAME_RATE_KEY) === String(FPS.high) ? { fps: FPS.high } : {}),
  };
}

export function saveStreamSettings(kind: StreamKind, settings: StreamSettings): void {
  writeStored(STREAM_KEYS[kind].quality, settings.quality);
  writeStored(STREAM_KEYS[kind].mode, settings.mode);
  if (kind === "screen") writeStored(FRAME_RATE_KEY, String(settings.fps ?? FPS.standard));
}

/** The camera picked in the camera's menu, or null for the browser's default. */
export function loadCameraDevice(): string | null {
  return readStored(CAMERA_DEVICE_KEY) || null;
}

export function saveCameraDevice(deviceId: string): void {
  writeStored(CAMERA_DEVICE_KEY, deviceId);
}

/** How I hear the stream I watch, or its person's voice. */
export function loadHearing(of: HearingOf): HearingPrefs {
  const keys = HEARING_KEYS[of];
  return {
    volume: between0and1(Number(readStored(keys.volume) ?? DEFAULT_HEARING.volume), DEFAULT_HEARING.volume),
    muted: readStored(keys.muted) === "true",
  };
}

export function saveHearing(of: HearingOf, prefs: HearingPrefs): void {
  writeStored(HEARING_KEYS[of].volume, String(prefs.volume));
  writeStored(HEARING_KEYS[of].muted, String(prefs.muted));
}

export function loadAmbilight(): AmbilightPrefs {
  const brightness = Number(readStored(AMBILIGHT_KEYS.brightness) ?? DEFAULT_AMBILIGHT.brightness);
  const inRange = Number.isFinite(brightness) && brightness >= 0 && brightness <= 1;
  return {
    on: readStored(AMBILIGHT_KEYS.on) !== "false",
    brightness: inRange ? brightness : DEFAULT_AMBILIGHT.brightness,
  };
}

export function saveAmbilight(prefs: AmbilightPrefs): void {
  writeStored(AMBILIGHT_KEYS.on, String(prefs.on));
  writeStored(AMBILIGHT_KEYS.brightness, String(prefs.brightness));
}

/** Off unless this browser saved it on: an admin sees Xovê as members do until they choose otherwise. */
export function loadAdminView(): boolean {
  return readStored(ADMIN_VIEW_KEY) === "true";
}

export function saveAdminView(on: boolean): void {
  writeStored(ADMIN_VIEW_KEY, String(on));
}

/** Whether this browser already answered the invite to set up a profile. */
export function loadInviteAnswered(): boolean {
  return readStored(PROFILE_INVITE_KEY) === "true";
}

export function saveInviteAnswered(): void {
  writeStored(PROFILE_INVITE_KEY, "true");
}

export function loadVoicePrefs(): VoicePrefs {
  const processing = processingFrom(readStored(MIC_PROCESSING_KEY));
  const flag = (k: VoiceFlag) => {
    const value = processing[k];
    return typeof value === "boolean" ? value : DEFAULT_VOICE[k];
  };
  const sensitivity = processing.sensitivity;
  return {
    micId: readStored(MIC_DEVICE_KEY),
    echoCancellation: flag("echoCancellation"),
    noiseSuppression: flag("noiseSuppression"),
    autoGainControl: flag("autoGainControl"),
    voiceIsolation: flag("voiceIsolation"),
    sensitivity:
      typeof sensitivity === "number"
        ? between0and1(sensitivity, DEFAULT_VOICE.sensitivity)
        : DEFAULT_VOICE.sensitivity,
  };
}

export function saveVoicePrefs(prefs: VoicePrefs): void {
  if (prefs.micId) writeStored(MIC_DEVICE_KEY, prefs.micId);
  const { micId: _, ...processing } = prefs;
  writeStored(MIC_PROCESSING_KEY, JSON.stringify(processing));
}
