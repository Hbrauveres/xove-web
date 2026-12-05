import { describe, expect, it } from "vitest";
import { generatedColours } from "./generated-colours.util";
import { hexToOklch } from "@shared/utils/colour-space.util";

const codes = () => ["K3TQ9XWA", "M8VD2HRP", "Q1ZN7BFE", "H6WC4KSM", "T9RB3NQV", "C2PX8JDT", "P0000002", "P0000003"];

describe("a generated banner's colours", () => {
  it("are the same for the same person every time, and different for everyone", () => {
    expect(generatedColours("K3TQ9XWA", 330)).toEqual(generatedColours("K3TQ9XWA", 330));
    const all = new Set(codes().map((code) => JSON.stringify(generatedColours(code, 200))));
    expect(all.size).toBe(codes().length);
  });

  it("are Spotlights of 2 or 3 colours, both counts coming up across people", () => {
    const counts = codes().map((code) => generatedColours(code, 20));
    for (const look of counts) expect(look.type).toBe("spots");
    expect(new Set(counts.map((look) => look.colours.length))).toEqual(new Set([2, 3]));
  });

  it("start near the person's own hue", () => {
    for (const code of codes()) {
      const hues = generatedColours(code, 250).colours.map((c) => hexToOklch(c.colour)[2]);
      expect(Math.min(...hues.map((h) => Math.min(Math.abs(h - 250), 360 - Math.abs(h - 250))))).toBeLessThan(20);
    }
  });
});
