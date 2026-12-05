import { expect, it } from "vitest";
import { fitIn, keptWindow } from "./crop-overview.util";

const box = { width: 640, height: 192 };
const banner = { width: 1500, height: 500 };

it("draws a tall image as high as the box, centred across it", () => {
  expect(fitIn({ width: 1000, height: 1000 }, box)).toEqual({ x: 224, y: 0, width: 192, height: 192 });
});

it("keeps a whole 3 : 1 image's width, and a square's middle third, at the start", () => {
  const whole = keptWindow({ width: 3000, height: 1000 }, banner, { zoom: 1, x: 0, y: 0 }, box);
  expect(whole.width).toBeCloseTo(90);
  expect(whole.height).toBeCloseTo(100);
  const square = keptWindow({ width: 1000, height: 1000 }, banner, { zoom: 1, x: 0, y: 0 }, box);
  expect(square.width).toBeCloseTo(30);
  expect(square.height).toBeCloseTo(33.33);
  expect(square.y).toBeCloseTo(33.33);
});

it("shrinks the window as the zoom grows, and moves it the other way from the image", () => {
  const near = keptWindow({ width: 3000, height: 1000 }, banner, { zoom: 2, x: 100, y: 0 }, box);
  expect(near.width).toBeCloseTo(45);
  expect(near.x).toBeLessThan(5 + 22.5);
});
