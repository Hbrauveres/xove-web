import type { StreamKind, StreamQuality } from "@services/xove-api-service";
import type { AppConfig, OfferedQualities } from "../types/app-config.types";

/** Where the web app's own server serves its settings, filled in from its environment. */
export const APP_CONFIG_URL = "/config.json";

/** The most streams the room is drawn for: a larger setting would need the room's own design first. */
export const MAX_STREAM_PLACES = 6;

/** Nothing said: every reader falls back to what the API's answers say. */
export const NO_APP_CONFIG: AppConfig = { streamPlaces: null, screenQualities: null, cameraQualities: null };

/** The qualities the app knows, by their height in pixels. */
export const QUALITY_HEIGHTS: Record<StreamQuality, number> = { "1080p": 1080, "720p": 720, "480p": 480 };

/** A camera goes up to 720p: no need for more, and it spares the upload. */
export const MAX_HEIGHTS: Record<StreamKind, number> = { screen: 1080, camera: 720 };

/**
 * What's offered when the setting doesn't say (the API's defaults too). The bitrates are ceilings:
 * the browser and LiveKit send less by themselves when a connection can't keep up.
 */
export const DEFAULT_QUALITIES: Record<StreamKind, OfferedQualities> = {
  screen: [
    { id: "1080p", maxBitrate: 12_000_000 },
    { id: "720p", maxBitrate: 3_500_000 },
  ],
  camera: [{ id: "720p", maxBitrate: 4_000_000 }],
};

export const BITS_PER_MBIT = 1_000_000;

/** How long the app waits for its settings before it shows without them. */
export const APP_CONFIG_WAIT_MS = 3000;
