import type { StreamQuality } from "@services/xove-api-service";

/** A quality that's offered, with the most it may be sent at, in bits per second. */
export type OfferedQuality = { id: StreamQuality; maxBitrate: number };

/** An offered list: never empty. */
export type OfferedQualities = readonly [OfferedQuality, ...OfferedQuality[]];

/** The settings the web app's own server hands it in `/config.json`, shared with the API. */
export type AppConfig = {
  /** How many streams can be live at once, 1 to 6; null when the file didn't say (or said it wrong). */
  streamPlaces: number | null;
  /** The qualities offered for a screen and for a camera, best first; null when not said. */
  screenQualities: OfferedQualities | null;
  cameraQualities: OfferedQualities | null;
};
