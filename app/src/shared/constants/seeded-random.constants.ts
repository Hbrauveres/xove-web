/** FNV-1a's start and prime, then the mixer's multipliers and shifts: the same series for the same text. */
export const HASH = {
  offset: 2166136261,
  prime: 16777619,
  mixA: 2246822507,
  mixB: 3266489909,
  shiftA: 15,
  shiftB: 13,
  shiftC: 16,
  range: 4294967296,
} as const;
