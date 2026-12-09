import { expect, it } from "vitest";
import { framePerPixel, stagePlace } from "./stage-place.util";

const frame = { width: 512, height: 512 };
const stage = { width: 880, height: 500, kept: 380 };

it("draws the photo covering the kept part at zoom 1, centred in the area", () => {
  const at = stagePlace({ width: 2000, height: 1000 }, frame, stage, { zoom: 1, x: 0, y: 0 });

  expect(at.height).toBeCloseTo(380);
  expect(at.width).toBeCloseTo(760);
  expect(at.x + at.width / 2).toBeCloseTo(440);
});

it("moves with the view, in the area's pixels", () => {
  const at = stagePlace({ width: 1000, height: 1000 }, frame, stage, { zoom: 2, x: 128, y: 0 });

  expect(at.width).toBeCloseTo(760);
  expect(at.x + at.width / 2).toBeCloseTo(440 + 128 * (380 / 512));
});

it("turns a page pixel into the frame's, however wide the area is shown", () => {
  // the picture's round crop is drawn 280 wide, all of it kept, for a 512 frame
  expect(framePerPixel("picture", 140)).toBeCloseTo(2 * (512 / 280));
  expect(framePerPixel("banner", 660)).toBeCloseTo(2 * (1500 / 1320));
});
