import { describe, expect, it } from "vitest";
import { hexToHsv, hsvToHex } from "./hsv.util";

describe("hue, saturation and brightness", () => {
  it("go to #rrggbb and back without drifting", () => {
    for (const hex of ["#7b3fd6", "#e0744a", "#2fc1c9", "#ffffff", "#000000", "#ef4b4b"])
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
  });

  it("read a known colour", () => {
    expect(hexToHsv("#ff0000")).toEqual({ h: 0, s: 1, v: 1 });
    const blue = hexToHsv("#3f7be0");
    expect(blue.h).toBeCloseTo(217.6, 0);
    expect(blue.s).toBeCloseTo(0.72, 2);
    expect(blue.v).toBeCloseTo(0.88, 2);
  });

  it("keep the hue they're given for a grey, so the hue bar stays where it was", () => {
    expect(hexToHsv("#808080", 200).h).toBe(200);
    expect(hexToHsv("#000000", 42).h).toBe(42);
  });
});
