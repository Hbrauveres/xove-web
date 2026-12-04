import { describe, expect, it } from "vitest";
import { hueOf } from "./person-colour.util";

describe("a person's colour", () => {
  it("is the same for the same person, and on the colour wheel", () => {
    expect(hueOf("P0000042")).toBe(hueOf("P0000042"));
    for (const id of ["P0000001", "P0000002", "P0000042", "P0001000"]) {
      expect(hueOf(id)).toBeGreaterThanOrEqual(0);
      expect(hueOf(id)).toBeLessThan(360);
    }
  });

  it("puts people whose ids differ only at the end far apart", () => {
    const gap = Math.abs(hueOf("P0000003") - hueOf("P0000004"));
    expect(Math.min(gap, 360 - gap)).toBeGreaterThan(30);
  });

  it("keeps the colours everyone already has", () => {
    expect([hueOf("P0000002"), hueOf("P0000003"), hueOf("P0000042")]).toEqual([75, 213, 206]);
  });
});
