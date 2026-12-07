import { describe, expect, it } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import { PERCENT } from "@shared/constants/math.constants";
import { BLEND } from "../constants/banner-blend.constants";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import { blendAt, blendDots, blendPixels } from "./banner-blend.util";

const colour = (c: string, x: number, y: number, strength = 50): BannerColour => ({ colour: c, strength, x, y });
const at = (colours: BannerColour[], x: number, y: number) =>
  blendAt(blendDots(colours), (x / PERCENT) * BANNER_ASPECT, y / PERCENT);
const near = (rgb: number[], want: number[], by = 1) => rgb.forEach((v, i) => expect(v).toBeCloseTo(want[i] ?? 0, -by));
/** The biggest change of any channel between neighbouring points of the picture. */
function steepest(pixels: Uint8ClampedArray, width: number): number {
  let most = 0;
  for (let i = 0; i + 3 < pixels.length; i++) {
    const right = (i + 3) % (width * 3) >= 3 ? Math.abs((pixels[i + 3] ?? 0) - (pixels[i] ?? 0)) : 0;
    const below = Math.abs((pixels[i + width * 3] ?? pixels[i] ?? 0) - (pixels[i] ?? 0));
    most = Math.max(most, right, below);
  }
  return most;
}

describe("the banner's blend", () => {
  const two = [colour("#ff0000", 20, 50), colour("#0000ff", 80, 50)];

  it("shows each colour at its own dot, and beyond it out to the border", () => {
    near(at(two, 20, 50), [255, 0, 0]);
    near(at(two, 80, 50), [0, 0, 255]);
    near(at(two, 0, 0), [255, 0, 0]);
    near(at(two, 100, 100), [0, 0, 255]);
    const three = [colour("#ff0000", 15, 20), colour("#00ff00", 50, 80), colour("#0000ff", 85, 20)];
    near(at(three, 15, 20), [255, 0, 0]);
    near(at(three, 50, 80), [0, 255, 0]);
    near(at(three, 85, 20), [0, 0, 255]);
  });

  it("runs evenly from one dot to the next, in RGB as a CSS gradient: halfway, the halfway colour", () => {
    near(at(two, 50, 50), [127.5, 0, 127.5]);
    near(at(two, 35, 50), [191, 0, 64]);
  });

  it("moves the middle toward the weaker dot: at 100 against 0, 85% of the way, 70% of the half", () => {
    const strong = [colour("#ff0000", 20, 50, 100), colour("#0000ff", 80, 50, 0)];
    near(at(strong, 20 + 0.85 * 60, 50), [127.5, 0, 127.5]);
    near(at(strong, 50, 50), [255, 0, 0], 2);
  });

  it("mixes close dots instead of meeting in a line, and dots on top of each other are one colour", () => {
    const close = [colour("#ff0000", 49, 50), colour("#0000ff", 51, 50)];
    const left = at(close, 0, 50);
    const right = at(close, 100, 50);
    expect(left[0]).toBeGreaterThan(right[0] ?? 0);
    expect(left[2]).toBeGreaterThan(0);
    const stacked = [colour("#ff0000", 50, 50, 50), colour("#0000ff", 50, 50, 50), colour("#00ff00", 50, 50, 50)];
    near(at(stacked, 0, 0), [85, 85, 85]);
    near(at(stacked, 100, 100), [85, 85, 85]);
    const stronger = at([colour("#ff0000", 50, 50, 100), colour("#0000ff", 50, 50, 0)], 0, 0);
    expect(stronger[0]).toBeGreaterThan(stronger[2] ?? 0);
  });

  it("has no step anywhere, with 2 and 3 dots, far apart, close and on top of each other", () => {
    const cases = [
      two,
      [colour("#e08f4a", 25, 55), colour("#12f080", 92, 15), colour("#9a45e8", 61, 85)],
      [colour("#000000", 45, 45), colour("#f57a3a", 46, 45), colour("#3ab0f0", 100, 90)],
      [colour("#000000", 46, 45), colour("#f57a3a", 45.4, 46), colour("#3ab0f0", 46.2, 46.4)],
      [colour("#ffffff", 10, 10, 100), colour("#000000", 90, 90, 0)],
    ];
    // A gradient at least 0.6 of the height long changes at most 255 over 30 points: under 10 between neighbours.
    for (const colours of cases) expect(steepest(blendPixels(colours), BLEND.width)).toBeLessThan(12);
  });

  it("is one flat colour with one colour", () => {
    const pixels = blendPixels([colour("#7b3fd6", 20, 30)], 6, 2);
    expect([...pixels]).toEqual(Array.from({ length: 12 }, () => [0x7b, 0x3f, 0xd6]).flat());
  });

  it("draws white as white, the colours as picked", () => {
    near(at([colour("#ffffff", 20, 50), colour("#6a4cff", 80, 50)], 20, 50), [255, 255, 255]);
  });
});
