import { describe, expect, it } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import { hexToOklch, hexToRgb } from "./colour-space.util";
import { spotlightEdge, spotlightPixels } from "./spotlight-pixels.util";

const W = 150;
const H = 50;
const one = (strength: number, x = 50, y = 50, colour = "#7b3fd6"): BannerColour => ({ colour, strength, x, y });
const at = (pixels: Uint8ClampedArray, x: number, y: number) =>
  Array.from(pixels.slice((y * W + x) * 3, (y * W + x) * 3 + 3));
const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

describe("one colour's spotlight", () => {
  it("is the colour itself at its dot", () => {
    const rgb = hexToRgb("#7b3fd6");
    const pixels = spotlightPixels(one(30), W, H);
    at(pixels, 75, 25).forEach((c, i) => expect(Math.abs(c - (rgb[i] ?? 0))).toBeLessThanOrEqual(2));
  });

  it("dims its border the more, the lower the strength, keeping its hue and never reaching grey or black", () => {
    const [L, C, h] = hexToOklch("#7b3fd6");
    let lastLight = Infinity;
    for (const strength of [90, 60, 30, 0]) {
      const [l, c, edgeHue] = hexToOklch(spotlightEdge("#7b3fd6", strength));
      expect(l).toBeLessThan(L);
      expect(l).toBeLessThan(lastLight);
      expect(l).toBeGreaterThan(L * 0.4);
      expect(c).toBeGreaterThan(C * 0.5);
      expect(hueGap(edgeHue, h)).toBeLessThan(6);
      lastLight = l;
    }
  });

  it("is the colour's own shade in every corner", () => {
    const pixels = spotlightPixels(one(0, 50, 50), W, H);
    const [, , h] = hexToOklch("#7b3fd6");
    for (const [x, y] of [
      [0, 0],
      [W - 1, 0],
      [0, H - 1],
      [W - 1, H - 1],
    ] as const) {
      const [r = 0, g = 0, b = 0] = at(pixels, x, y);
      const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
      expect(hueGap(hexToOklch(hex)[2], h)).toBeLessThan(8);
    }
  });

  it("changes smoothly from point to point: no crease anywhere", () => {
    for (const dot of [one(20, 50, 50), one(0, 15, 20), one(50, 85, 80)]) {
      const pixels = spotlightPixels(dot, W, H);
      for (let y = 0; y < H; y++)
        for (let x = 1; x < W; x++) {
          const a = at(pixels, x - 1, y);
          const b = at(pixels, x, y);
          a.forEach((c, i) => expect(Math.abs(c - (b[i] ?? 0))).toBeLessThanOrEqual(6));
        }
    }
  });

  it("follows its dot", () => {
    const left = spotlightPixels(one(10, 10, 50), W, H);
    const right = spotlightPixels(one(10, 90, 50), W, H);
    expect(at(left, 15, 25)[0]).toBeGreaterThan(at(right, 15, 25)[0] ?? 0);
  });
});
