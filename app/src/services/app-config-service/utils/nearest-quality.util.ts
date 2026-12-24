import type { StreamQuality } from "@services/xove-api-service";
import { QUALITY_HEIGHTS } from "../constants/app-config.constants";
import type { OfferedQualities, OfferedQuality } from "../types/app-config.types";

/** The offered quality closest in height to the one wanted (itself, when it's offered). */
export function nearestQuality(wanted: StreamQuality, offered: OfferedQualities): StreamQuality {
  const away = (q: OfferedQuality) => Math.abs(QUALITY_HEIGHTS[q.id] - QUALITY_HEIGHTS[wanted]);
  return offered.reduce((best, q) => (away(q) < away(best) ? q : best), offered[0]).id;
}
