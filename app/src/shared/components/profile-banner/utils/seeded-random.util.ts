import { HASH } from "../constants/seeded-random.constants";

/** Numbers from 0 to 1, the same series for the same text every time (FNV-1a, then a mix). */
export function seededRandom(text: string): () => number {
  let h: number = HASH.offset;
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), HASH.prime);
  return () => {
    h = Math.imul(h ^ (h >>> HASH.shiftA), HASH.mixA);
    h = Math.imul(h ^ (h >>> HASH.shiftB), HASH.mixB);
    return ((h ^= h >>> HASH.shiftC) >>> 0) / HASH.range;
  };
}
