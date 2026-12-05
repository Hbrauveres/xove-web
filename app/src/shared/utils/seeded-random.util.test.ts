import { describe, expect, it } from "vitest";
import { seededRandom } from "./seeded-random.util";

const series = (text: string, n: number) => {
  const next = seededRandom(text);
  return Array.from({ length: n }, next);
};

describe("a seeded series", () => {
  it("is the same for the same text, and differs between texts", () => {
    expect(series("K3TQ9XWA", 5)).toEqual(series("K3TQ9XWA", 5));
    expect(series("K3TQ9XWA", 5)).not.toEqual(series("M8VD2HRP", 5));
  });

  it("stays within 0 to 1 and spreads over it", () => {
    const values = series("P0000002", 2000);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThan(1);
    const halves = values.filter((v) => v < 0.5).length;
    expect(halves).toBeGreaterThan(900);
    expect(halves).toBeLessThan(1100);
  });
});
