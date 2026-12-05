import { describe, expect, it } from "vitest";
import { clampView, cropRect } from "./crop-rect.util";

const photo = { width: 2000, height: 1000 };
const square = { width: 512, height: 512 };

describe("the crop", () => {
  it("starts centred, the frame covered by the image's short side", () => {
    expect(cropRect(photo, square, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 500, y: 0, width: 1000, height: 1000 });
  });

  it("holds less of the image as it zooms", () => {
    expect(cropRect(photo, square, { zoom: 2, x: 0, y: 0 })).toEqual({ x: 750, y: 250, width: 500, height: 500 });
  });

  it("moves the other way from the image: dragged right, more of its left", () => {
    expect(cropRect(photo, square, { zoom: 1, x: 128, y: 0 }).x).toBe(250);
  });

  it("never shows past the image's edges", () => {
    expect(clampView(photo, square, { zoom: 1, x: 9999, y: 50 })).toEqual({ zoom: 1, x: 256, y: 0 });
    expect(clampView(photo, square, { zoom: 1, x: -9999, y: 0 }).x).toBe(-256);
  });
});
