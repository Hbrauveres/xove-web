import { describe, expect, it } from "vitest";
import { CROP_SIZE } from "../constants/crop.constants";
import { cropRect } from "./crop-rect.util";
import { aRecentImage } from "../../../testing/factories/recent-image.factory";
import { cropOfView, openedAt, viewOfCrop, zoomWithin } from "./crop-numbers.util";

const photo = { width: 3000, height: 2000 };

describe("the crop the API gets", () => {
  it("is the part the frame holds, in whole pixels, a square for the picture", () => {
    expect(cropOfView(photo, "picture", { zoom: 1, x: 0, y: 0 })).toEqual({ x: 500, y: 0, w: 2000, h: 2000 });
    expect(cropOfView(photo, "picture", { zoom: 3, x: 0, y: 0 })).toEqual({ x: 1167, y: 667, w: 667, h: 667 });
  });

  it("is exactly 3 : 1 for the banner, however the zoom rounds", () => {
    for (const zoom of [1, 1.37, 2.9, 4]) {
      const crop = cropOfView(photo, "banner", { zoom, x: 13.7, y: -4.2 });
      expect(crop.w).toBe(crop.h * 3);
    }
  });

  it("stays inside the photo at its corners", () => {
    const corner = cropOfView(photo, "picture", { zoom: 1.5, x: -99999, y: -99999 });

    expect(corner.x + corner.w).toBeLessThanOrEqual(photo.width);
    expect(corner.y + corner.h).toBeLessThanOrEqual(photo.height);
    expect(Math.min(corner.x, corner.y)).toBeGreaterThanOrEqual(0);
  });

  it("opens again where it was left: crop, view, crop", () => {
    const crop = { x: 900, y: 300, w: 1200, h: 400 };

    expect(cropOfView(photo, "banner", viewOfCrop(photo, "banner", crop))).toEqual(crop);
    const view = viewOfCrop(photo, "banner", crop);
    expect(cropRect(photo, CROP_SIZE.banner, view).x).toBeCloseTo(900);
  });

  it("opens an image saved before originals were kept at 100%, and zooming out stays there", () => {
    const saved = CROP_SIZE.picture;

    const view = viewOfCrop(saved, "picture", { x: 0, y: 0, w: saved.width, h: saved.height });

    expect(view).toEqual({ zoom: 1, x: 0, y: 0 });
    expect(zoomWithin(saved, "picture", 0.5)).toBe(1);
  });

  it("never zooms past what the API keeps: 64 pixels on the short side", () => {
    const small = { width: 200, height: 160 };

    expect(zoomWithin(small, "picture", 4)).toBe(2.5);
    expect(cropOfView(small, "picture", { zoom: zoomWithin(small, "picture", 4), x: 0, y: 0 }).h).toBe(64);
    expect(zoomWithin(photo, "picture", 9)).toBe(4);
  });
});

it("holds an original as an editor opens it: at its last crop", () => {
  const original = aRecentImage({ crop: { x: 900, y: 300, w: 1200, h: 400 } });
  const image = { width: 3000, height: 2000 } as ImageBitmap;

  const held = openedAt(image, "banner", original);

  expect(held.from).toEqual({ original });
  expect(cropOfView(image, "banner", held.start)).toEqual(original.crop);
});
