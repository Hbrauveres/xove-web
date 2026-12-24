import type { StreamQuality } from "@services/xove-api-service";
import type { DeviceList, GateState } from "../types/devices.types";

/** What a refused camera says: like any app, it asks once, and says how to allow it later. */
export const CAMERA_BLOCKED =
  "Your browser didn't allow the camera. Allow it for Xovê in your browser's or phone's settings, then try again.";

/** What the room says when no camera is there. */
export const CAMERA_MISSING = "No camera found.";

/** The size a screen is captured at. */
export const BEST_SCREEN = { width: 1920, height: 1080, fps: 30 } as const;

/** Each quality's size; all are sent at 30 frames a second. */
export const QUALITY_SIZES: Record<StreamQuality, { width: number; height: number; fps: number }> = {
  "1080p": BEST_SCREEN,
  "720p": { width: 1280, height: 720, fps: 30 },
  "480p": { width: 854, height: 480, fps: 30 },
};

/** How often the noise gate reads the level. */
export const TICK_MS = 10;
/** How long the gate stays open after the level drops under the line, so the ends of words aren't chopped. */
export const HOLD_MS = 250;
/** How fast the sound comes in and fades out (the gain's time constants). */
const ATTACK_MS = 10;
const RELEASE_MS = 100;
/** The gain gets about 95% there in three time constants; and a time constant is in seconds. */
const MS_PER_THREE_CONSTANTS = 3000;
export const ATTACK_TIME_CONSTANT = ATTACK_MS / MS_PER_THREE_CONSTANTS;
export const RELEASE_TIME_CONSTANT = RELEASE_MS / MS_PER_THREE_CONSTANTS;
/** How often the mic's meter reads the level: about 20 times a second. */
export const METER_MS = 50;
/** Stretches a voice's level (its RMS sits around 0.02–0.2) so speaking fills most of the meter. */
export const LEVEL_STRETCH = 6;
/** The analyser's window, for the gate and the meter alike. */
export const ANALYSER_SIZE = 512;

export const GATE_CLOSED: GateState = { open: false, heldFor: null };

/** The device lists before the browser has listed any. */
export const NO_DEVICES: DeviceList = { cameras: [], mics: [] };
