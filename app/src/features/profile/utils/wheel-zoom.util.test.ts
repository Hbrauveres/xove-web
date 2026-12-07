import { expect, it } from "vitest";
import { wheelZoom } from "./wheel-zoom.util";

it("zooms in proportion to the scroll: up in, down out, a small move a little", () => {
  expect(wheelZoom(2, { deltaY: -100, deltaMode: 0 })).toBeGreaterThan(2);
  expect(wheelZoom(2, { deltaY: 100, deltaMode: 0 })).toBeLessThan(2);
  const small = wheelZoom(2, { deltaY: 4, deltaMode: 0 });
  expect(2 - small).toBeLessThan(0.02);
});

it("reads a mouse's lines as the pixels they scroll, so both feel the same", () => {
  expect(wheelZoom(1, { deltaY: 3, deltaMode: 1 })).toBeCloseTo(wheelZoom(1, { deltaY: 99, deltaMode: 0 }));
});

it("going out and back in lands where it started", () => {
  expect(wheelZoom(wheelZoom(1.5, { deltaY: 120, deltaMode: 0 }), { deltaY: -120, deltaMode: 0 })).toBeCloseTo(1.5);
});
