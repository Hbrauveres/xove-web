// The page's randomness, seeded: a roll of the dice reads the same each run, as the clock does.

/** The seed every case's pages draw from: any fixed number (the fixed clock's date). */
export const RANDOM_SEED = 20_261_107;

/**
 * Replaces `Math.random` with a small seeded generator (mulberry32). Self-contained: it's sent to
 * the page as an init script.
 */
export function seedRandom(seed: number): void {
  let state = seed >>> 0;
  Math.random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
