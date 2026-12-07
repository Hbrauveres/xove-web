import { expect, it } from "vitest";
import { cropRect } from "../../../utils/crop-rect.util";
import { fitIn, grabOf, keptWindow, pointIn, viewAt } from "./crop-overview.util";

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

it("puts the kept part's centre where the overview is pressed", () => {
  const photo = { width: 3000, height: 1000 };
  const start = { zoom: 2, x: 0, y: 0 };
  // a 3 : 1 photo in the 10 : 3 box is drawn 576 wide from x 32: a quarter of it is at 32 + 144
  const moved = viewAt({ image: photo, frame: banner, view: start, box }, { x: 176, y: 96 }, { x: 0, y: 0 });

  expect(cropRect(photo, banner, moved).x + cropRect(photo, banner, moved).width / 2).toBeCloseTo(750);
  expect(moved.zoom).toBe(2);
});

it("carries the window from where it was held, and jumps to a press outside it", () => {
  const photo = { width: 3000, height: 1000 };
  const view = { zoom: 2, x: 0, y: 0 };

  const inside = grabOf({ image: photo, frame: banner, view, box }, { x: 340, y: 96 });
  expect(inside.x).toBeCloseTo(((340 - 320) / 576) * 3000);
  expect(viewAt({ image: photo, frame: banner, view, box }, { x: 340, y: 96 }, inside).x).toBeCloseTo(0);
  expect(grabOf({ image: photo, frame: banner, view, box }, { x: 20, y: 96 })).toEqual({ x: 0, y: 0 });
});

it("reads a pointer on the page as a point in the overview's own units", () => {
  const shown = { left: 100, top: 50, width: 320, height: 96 } as DOMRect;

  expect(pointIn(box, shown, { x: 260, y: 98 })).toEqual({ x: 320, y: 96 });
});
