import { describe, expect, it } from "vitest";
import { PERCENT } from "@shared/constants/math.constants";
import { BANNER_ASPECT } from "@shared/constants/banner-paint.constants";
import { underFace } from "@shared/utils/under-face.util";
import { emptiestSpot } from "./emptiest-spot.util";

/** How far apart two places are, in shares of the cover's width. */
const widths = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, (a.y - b.y) / BANNER_ASPECT) / PERCENT;

describe("the emptiest spot", () => {
  it("is never on a dot: wherever two dots are, at least a quarter of the cover's width from each", () => {
    const steps = [0, 10, 25, 40, 50, 60, 75, 90, 100];
    for (const ax of steps)
      for (const ay of steps)
        for (const bx of steps)
          for (const by of [0, 50, 100]) {
            const dots = [
              { x: ax, y: ay },
              { x: bx, y: by },
            ];
            const spot = emptiestSpot(dots);
            for (const d of dots) expect(widths(spot, d)).toBeGreaterThanOrEqual(0.25);
          }
  });

  it("is never under the picture, even where that's the emptiest", () => {
    const spot = emptiestSpot([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ]);
    expect(underFace(spot)).toBe(false);
  });

  it("goes to the far side from the dots, the same every time", () => {
    const dots = [
      { x: 10, y: 50 },
      { x: 30, y: 50 },
    ];
    expect(emptiestSpot(dots).x).toBe(100);
    expect(emptiestSpot(dots)).toEqual(emptiestSpot(dots));
  });

  it("is the middle with no dot", () => {
    expect(emptiestSpot([])).toEqual({ x: 50, y: 50 });
  });
});
