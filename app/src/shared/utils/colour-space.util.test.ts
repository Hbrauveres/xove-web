import { describe, expect, it } from "vitest";
import { hexToHsl, hexToOklch, hexToRgb, hslToHex, oklchToHex, rgbToHex } from "./colour-space.util";

describe("colour spaces", () => {
  it("reads and writes #rrggbb", () => {
    expect(hexToRgb("#7B3fd6")).toEqual([123, 63, 214]);
    expect(rgbToHex([123, 63, 214])).toBe("#7b3fd6");
    expect(rgbToHex([300, -4, 0.4])).toBe("#ff0000");
  });

  it("goes to HSL and back", () => {
    const [h, s, l] = hexToHsl("#7b3fd6");
    expect(h).toBeCloseTo(264, 0);
    expect(s).toBeCloseTo(65, 0);
    expect(l).toBeCloseTo(54, 0);
    expect(hslToHex(h, s, l)).toBe("#7b3fd6");
  });

  it("goes to OKLCH and back without drifting", () => {
    for (const hex of ["#7b3fd6", "#e0744a", "#000000", "#ffffff", "#2fc1c9"]) {
      const [L, C, H] = hexToOklch(hex);
      expect(oklchToHex(L, C, H)).toBe(hex);
    }
    // A known point: sRGB red.
    const [L, C, H] = hexToOklch("#ff0000");
    expect(L).toBeCloseTo(0.628, 2);
    expect(C).toBeCloseTo(0.258, 2);
    expect(H).toBeCloseTo(29.2, 0);
  });

  it("keeps a colour outside what a screen shows inside it, by lowering its strength, not its hue", () => {
    const hex = oklchToHex(0.7, 0.4, 145);
    const [, C, H] = hexToOklch(hex);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(C).toBeLessThan(0.4);
    expect(H).toBeCloseTo(145, -1);
  });
});
