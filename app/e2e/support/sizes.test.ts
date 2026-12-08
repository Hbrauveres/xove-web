import { describe, expect, it } from "vitest";
import { SIZES } from "./sizes.ts";

describe("the sizes", () => {
  it("are one desktop, 1920 × 1080: 1280 × 720 is checked by hand on staging, and no phone runs the cases", () => {
    expect(SIZES.map((s) => `${s.name} ${s.width}×${s.height}`)).toEqual(["desktop-1080 1920×1080"]);
  });
});
