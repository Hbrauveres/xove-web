import { MAX_HEIGHTS, MAX_STREAM_PLACES } from "../constants/app-config.constants";
import type { AppConfig } from "../types/app-config.types";
import { parseQualities } from "./parse-qualities.util";

const isPlaces = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_STREAM_PLACES;

/** The file's settings, each one kept only when it's what it should be; anything else is left out. */
export function parseAppConfig(raw: unknown): AppConfig {
  const file: Record<string, unknown> = typeof raw === "object" && raw !== null ? { ...raw } : {};
  return {
    streamPlaces: isPlaces(file.streamPlaces) ? file.streamPlaces : null,
    screenQualities: parseQualities(file.screenQualities, MAX_HEIGHTS.screen),
    cameraQualities: parseQualities(file.cameraQualities, MAX_HEIGHTS.camera),
  };
}
