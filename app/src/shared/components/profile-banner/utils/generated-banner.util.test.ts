import { describe, expect, it } from "vitest";
import { generatedBanner } from "./generated-banner.util";

const CODES = ["K3TQ9XWA", "M8VD2HRP", "Q1ZN7BFE", "H6WC4KSM", "T9RB3NQV", "C2PX8JDT", "P0000002", "P0000003"];

describe("a generated banner", () => {
  it("is the same for the same person every time", () => {
    expect(generatedBanner("K3TQ9XWA", 330)).toBe(generatedBanner("K3TQ9XWA", 330));
  });

  it("is different for everyone", () => {
    const banners = new Set(CODES.map((code) => generatedBanner(code, 200)));
    expect(banners.size).toBe(CODES.length);
  });

  it("starts at the person's own colour", () => {
    for (const code of CODES)
      expect(generatedBanner(code, 137)).toMatch(/linear-gradient\(\d+deg, hsl\(137 55% 2[68]%\)/);
  });

  it("is a gradient of two or three colours under one or two soft lights", () => {
    const shapes = CODES.map((code) => {
      const banner = generatedBanner(code, 20);
      const colours = banner.slice(banner.indexOf("linear-gradient")).match(/hsl\(/g)?.length;
      const lights = banner.match(/radial-gradient/g)?.length;
      return `${colours}:${lights}`;
    });
    for (const shape of shapes) expect(["2:1", "2:2", "3:1", "3:2"]).toContain(shape);
    // Across people, both counts vary.
    expect(new Set(shapes.map((s) => s[0])).size).toBe(2);
    expect(new Set(shapes.map((s) => s[2])).size).toBe(2);
  });

  it("never lights a focus near white", () => {
    for (const code of CODES) expect(generatedBanner(code, 60)).not.toMatch(/hsl\(\d+ \d+% (8|9)\d%/);
  });
});
