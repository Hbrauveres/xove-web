import { describe, expect, it } from "vitest";
import type { BannerColour, BannerType } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "../types/banner-palette.types";
import { rollPalette } from "./banner-palette.util";
import { hexToOklch } from "./colour-space.util";

const ROLLS = 1000;
/** A replayable series for the test (mulberry32), seeded by the text. */
const seededRandom = (text: string) => {
  let h = [...text].reduce((a, ch) => Math.imul(a ^ (ch.codePointAt(0) ?? 0), 16777619), 2166136261);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const start = (type: BannerType, count = 3, locks = [open(), open(), open()]): PaletteRoll => ({
  type,
  count,
  locks,
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
    { colour: "#e0744a", strength: 80, x: 70, y: 30 },
    { colour: "#c23d78", strength: 55, x: 45, y: 60 },
  ],
});
const rolls = (from: PaletteRoll, seed: string): BannerColour[][] => {
  const random = seededRandom(seed);
  return Array.from({ length: ROLLS }, () => rollPalette(from, random));
};
const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/** How far round the wheel the nearest colour may sit from a kept one, in degrees. */
const NEAREST_MATCH = 120;

describe("the dice", () => {
  it("always gives three valid colours, inside the banner", () => {
    for (const type of ["spots", "bars"] as const)
      for (const palette of rolls(start(type), `valid-${type}`)) {
        expect(palette).toHaveLength(3);
        for (const c of palette) {
          expect(c.colour).toMatch(/^#[0-9a-f]{6}$/);
          expect(c.strength).toBeGreaterThanOrEqual(0);
          expect(c.strength).toBeLessThanOrEqual(100);
          for (const v of [c.x, c.y]) expect(v >= 0 && v <= 100).toBe(true);
        }
      }
  });

  it("is replayed exactly by the same random numbers", () => {
    expect(rolls(start("spots"), "same")).toEqual(rolls(start("spots"), "same"));
  });

  it("never draws a murky colour: yellows, limes and browns only light", () => {
    for (const palette of rolls(start("spots"), "mud"))
      for (const { colour } of palette) {
        const [L, , H] = hexToOklch(colour);
        if (H > 60 && H < 130) expect(L).toBeGreaterThan(0.76);
      }
  });

  it("mostly picks colours close on the wheel, and sometimes far apart", () => {
    const spans = rolls(start("spots"), "harmony").map((p) => {
      const hues = p.map((c) => hexToOklch(c.colour)[2]);
      return Math.max(hueGap(hues[0]!, hues[1]!), hueGap(hues[0]!, hues[2]!));
    });
    const close = spans.filter((s) => s < 100).length / ROLLS;
    expect(close).toBeGreaterThan(0.4);
    expect(close).toBeLessThan(0.8);
    expect(spans.some((s) => s > 150)).toBe(true);
  });

  it("gives colours of a similar strength", () => {
    for (const palette of rolls(start("spots"), "chroma")) {
      const chromas = palette.map((c) => hexToOklch(c.colour)[1]).filter((c) => c > 0.05);
      expect(Math.max(...chromas) - Math.min(...chromas)).toBeLessThan(0.12);
    }
  });

  it("spreads the Bars' ends out, mirrored through the middle, and now and then puts the middle near an end", () => {
    let accents = 0;
    for (const [first, middle, last] of rolls(start("bars"), "bars")) {
      expect(first!.x + last!.x).toBeCloseTo(100, 5);
      expect(first!.y + last!.y).toBeCloseTo(100, 5);
      expect(Math.hypot((first!.x - 50) / 42, (first!.y - 50) / 38)).toBeGreaterThanOrEqual(0.8 - 1e-9);
      const along =
        Math.hypot(middle!.x - first!.x, middle!.y - first!.y) / Math.hypot(last!.x - first!.x, last!.y - first!.y);
      if (along < 0.2 || along > 0.8) accents++;
    }
    expect(accents / ROLLS).toBeGreaterThan(0.14);
    expect(accents / ROLLS).toBeLessThan(0.26);
  });

  it("keeps every locked part as it was, and changes the rest", () => {
    const locks = [
      { colour: true, strength: false, place: false },
      { colour: false, strength: true, place: false },
      { colour: false, strength: false, place: true },
    ];
    const from = start("spots", 3, locks);
    for (const [one, two, three] of rolls(from, "locks").slice(0, 50)) {
      expect(one!.colour).toBe("#7b3fd6");
      expect(two!.strength).toBe(80);
      expect([three!.x, three!.y]).toEqual([45, 60]);
    }
    const changed = rolls(from, "locks").slice(0, 50);
    expect(new Set(changed.map(([one]) => one!.strength)).size).toBeGreaterThan(1);
    expect(new Set(changed.map(([, two]) => two!.colour)).size).toBeGreaterThan(1);
  });

  it("in Bars, keeps both ends where they are when either end's place is locked", () => {
    for (const lockedEnd of [0, 1]) {
      const locks = [open(), open(), open()];
      locks[lockedEnd === 0 ? 0 : 1]!.place = true;
      const from = {
        ...start("bars", 2, locks),
        colours: [
          { colour: "#7b3fd6", strength: 70, x: 20, y: 80 },
          { colour: "#e0744a", strength: 80, x: 80, y: 20 },
          { colour: "#c23d78", strength: 55, x: 50, y: 50 },
        ],
      };
      for (const [first, last] of rolls(from, `ends-${lockedEnd}`).slice(0, 30)) {
        expect([first!.x, first!.y, last!.x, last!.y]).toEqual([20, 80, 80, 20]);
      }
    }
  });

  it("builds the other colours to match a kept one", () => {
    const locks = [{ colour: true, strength: false, place: false }, open(), open()];
    for (const palette of rolls(start("spots", 3, locks), "lead").slice(0, 200)) {
      const kept = hexToOklch(palette[0]!.colour);
      // Every harmony puts its middle colour at most half its span (≤ 90°) from the first, plus the lean to warm.
      const nearest = Math.min(...palette.slice(1).map((c) => hueGap(hexToOklch(c.colour)[2], kept[2])));
      expect(nearest).toBeLessThan(NEAREST_MATCH);
      expect(Math.abs(hexToOklch(palette[1]!.colour)[0] - kept[0])).toBeLessThan(0.36);
    }
  });

  it("starts at a hue it's given, for a person's own banner", () => {
    const random = seededRandom("start");
    for (let i = 0; i < 100; i++) {
      const palette = rollPalette(start("spots", 3), random, 250);
      const hues = palette.map((c) => hexToOklch(c.colour)[2]);
      expect(Math.min(...hues.map((h) => hueGap(h, 250)))).toBeLessThan(20);
    }
  });
});
