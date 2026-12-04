import { describe, expect, it } from "vitest";
import { keptInside } from "./kept-inside.util";

describe("keptInside", () => {
  it("leaves a panel that fits where it is", () => {
    expect(keptInside(100, 440, 1280, 8)).toBe(0);
  });

  it("moves it in from the right edge, or the left", () => {
    expect(keptInside(1000, 1340, 1280, 8)).toBe(-68);
    expect(keptInside(-20, 320, 1280, 8)).toBe(28);
  });

  it("keeps the left edge in when it's wider than the window", () => {
    expect(keptInside(0, 400, 300, 8)).toBe(8);
  });
});
