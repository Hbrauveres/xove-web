import { BITS_PER_MBIT, QUALITY_HEIGHTS } from "../constants/app-config.constants";
import type { OfferedQualities, OfferedQuality } from "../types/app-config.types";

const isId = (value: string): value is OfferedQuality["id"] => Object.hasOwn(QUALITY_HEIGHTS, value);

/** Plain digits, with an optional decimal part: what the API accepts too. */
const isBitrate = (mbit: string) => /^\d+(\.\d+)?$/.test(mbit) && Number(mbit) > 0;

/** One "name:Mbit/s" of the list; null when the name or the number is wrong, or it's over the height. */
function parseEntry(entry: string, maxHeight: number): OfferedQuality | null {
  const [id = "", mbit = "", ...rest] = entry.trim().split(":");
  if (rest.length > 0 || !isId(id) || QUALITY_HEIGHTS[id] > maxHeight || !isBitrate(mbit)) return null;
  return { id, maxBitrate: Math.round(Number(mbit) * BITS_PER_MBIT) };
}

/** A list like "1080p:12,720p:3.5" (name:Mbit/s); best first, or null when any of it is wrong. */
export function parseQualities(raw: unknown, maxHeight: number): OfferedQualities | null {
  if (typeof raw !== "string") return null;
  const offered: OfferedQuality[] = [];
  for (const entry of raw.split(",")) {
    const quality = parseEntry(entry, maxHeight);
    if (!quality || offered.some((q) => q.id === quality.id)) return null;
    offered.push(quality);
  }
  const [best, ...rest] = offered.sort((a, b) => QUALITY_HEIGHTS[b.id] - QUALITY_HEIGHTS[a.id]);
  return best ? [best, ...rest] : null;
}
