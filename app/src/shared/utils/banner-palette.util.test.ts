import { describe, expect, it } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "../types/banner-palette.types";
import { rollPalette } from "./banner-palette.util";
import { hexToOklch } from "./colour-space.util";
import { underFace } from "./under-face.util";
import { SPOT_PLACES } from "../constants/banner-palette.constants";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import { PERCENT } from "../constants/math.constants";

const ROLLS = 1000;
/** How far apart two places are on the 3 : 1 banner, its height as 1. */
const gap = (a: BannerColour, b: BannerColour) =>
  Math.hypot(((a.x - b.x) / PERCENT) * BANNER_ASPECT, (a.y - b.y) / PERCENT);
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
const start = (count = 3, locks = [open(), open(), open()]): PaletteRoll => ({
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
    for (const palette of rolls(start(), "valid")) {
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
    expect(rolls(start(), "same")).toEqual(rolls(start(), "same"));
  });

  it("never draws a murky colour: yellows, limes and browns only light", () => {
    for (const palette of rolls(start(), "mud"))
      for (const { colour } of palette) {
        const [L, , H] = hexToOklch(colour);
        if (H > 60 && H < 130) expect(L).toBeGreaterThan(0.76);
      }
  });

  it("mostly picks colours close on the wheel, and sometimes far apart", () => {
    const spans = rolls(start(), "harmony").map((p) => {
      const hues = p.map((c) => hexToOklch(c.colour)[2]);
      return Math.max(hueGap(hues[0]!, hues[1]!), hueGap(hues[0]!, hues[2]!));
    });
    const close = spans.filter((s) => s < 100).length / ROLLS;
    expect(close).toBeGreaterThan(0.4);
    expect(close).toBeLessThan(0.8);
    expect(spans.some((s) => s > 150)).toBe(true);
  });

  it("gives colours of a similar strength", () => {
    for (const palette of rolls(start(), "chroma")) {
      const chromas = palette.map((c) => hexToOklch(c.colour)[1]).filter((c) => c > 0.05);
      expect(Math.max(...chromas) - Math.min(...chromas)).toBeLessThan(0.12);
    }
  });

  it("places colours anywhere, not one per third: each reaches every third, with 2 colours too", () => {
    for (const count of [2, 3]) {
      const palettes = rolls(start(count), `thirds-${count}`);
      for (let i = 0; i < count; i++)
        for (const third of [0, 1, 2]) {
          const inThird = palettes.filter((p) => Math.floor((p[i]!.x / 100) * 3) === third).length;
          expect(inThird).toBeGreaterThan(ROLLS / 10);
        }
    }
  });

  it("places colours down as well as across, so one sometimes sits above another", () => {
    const palettes = rolls(start(2), "stacked");
    const stacked = palettes.filter(([a, b]) => Math.abs(a!.x - b!.x) < 10).length;
    expect(stacked).toBeGreaterThan(ROLLS / 50);
    expect(palettes.some(([a]) => a!.y > 70)).toBe(true);
  });

  it("keeps every colour on the banner, a little apart from the others, and out from under the picture", () => {
    for (const palette of rolls(start(3), "apart")) {
      for (const c of palette) {
        expect(c.x).toBeGreaterThanOrEqual(SPOT_PLACES.across.from);
        expect(c.x).toBeLessThanOrEqual(SPOT_PLACES.across.to);
        expect(c.y).toBeGreaterThanOrEqual(SPOT_PLACES.down.from);
        expect(c.y).toBeLessThanOrEqual(SPOT_PLACES.down.to);
        expect(underFace(c)).toBe(false);
      }
      const [one, two, three] = palette;
      for (const [a, b] of [
        [one!, two!],
        [one!, three!],
        [two!, three!],
      ] as const)
        expect(gap(a, b)).toBeGreaterThanOrEqual(SPOT_PLACES.apart);
    }
  });

  it("keeps the free colours apart from a kept place too", () => {
    const locks = [{ colour: false, strength: false, place: true }, open(), open()];
    for (const [kept, ...free] of rolls(start(3, locks), "kept-place").slice(0, 300))
      for (const c of free) expect(gap(c, kept!)).toBeGreaterThanOrEqual(SPOT_PLACES.apart);
  });

  it("keeps every locked part as it was, and changes the rest", () => {
    const locks = [
      { colour: true, strength: false, place: false },
      { colour: false, strength: true, place: false },
      { colour: false, strength: false, place: true },
    ];
    const from = start(3, locks);
    for (const [one, two, three] of rolls(from, "locks").slice(0, 50)) {
      expect(one!.colour).toBe("#7b3fd6");
      expect(two!.strength).toBe(80);
      expect([three!.x, three!.y]).toEqual([45, 60]);
    }
    const changed = rolls(from, "locks").slice(0, 50);
    expect(new Set(changed.map(([one]) => one!.strength)).size).toBeGreaterThan(1);
    expect(new Set(changed.map(([, two]) => two!.colour)).size).toBeGreaterThan(1);
  });

  it("builds the other colours to match a kept one", () => {
    const locks = [{ colour: true, strength: false, place: false }, open(), open()];
    for (const palette of rolls(start(3, locks), "lead").slice(0, 200)) {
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
      const palette = rollPalette(start(3), random, 250);
      const hues = palette.map((c) => hexToOklch(c.colour)[2]);
      expect(Math.min(...hues.map((h) => hueGap(h, 250)))).toBeLessThan(20);
    }
  });
});

describe("a place no try could find", () => {
  it("is still never under the picture, even when every try lands there", () => {
    for (const phase of [0, 1]) {
      // Every other number lands across the middle, the rest at the very bottom: each try is under the face.
      let n = phase;
      const stubborn = () => (++n % 2 ? 0.5 : 0.99);
      for (const c of rollPalette(start(), stubborn)) expect(underFace(c)).toBe(false);
    }
  });
});
