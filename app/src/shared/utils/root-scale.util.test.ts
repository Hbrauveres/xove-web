import { afterEach, describe, expect, it } from "vitest";
import { rootScale } from "./root-scale.util";

describe("rootScale", () => {
  afterEach(() => {
    document.documentElement.style.fontSize = "";
  });

  it("is the root's font size against 16 px", () => {
    document.documentElement.style.fontSize = "21.333px";
    expect(rootScale()).toBeCloseTo(1.3333, 3);
    document.documentElement.style.fontSize = "12.8px";
    expect(rootScale()).toBeCloseTo(0.8, 5);
  });

  it("is 1 at 16 px, and when there's no size to read", () => {
    document.documentElement.style.fontSize = "16px";
    expect(rootScale()).toBe(1);
    document.documentElement.style.fontSize = "";
    expect(rootScale()).toBe(1);
  });
});
