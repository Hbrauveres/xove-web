import { describe, expect, it } from "vitest";
import type { BannerType } from "@services/xove-api-service";
import type { PaletteRoll } from "@shared/types/banner-palette.types";
import { canMove, moved, shownPlaces } from "./dot-place.util";

const open = () => ({ colour: false, strength: false, place: false });
const dots = (type: BannerType, count = 3, lockedPlace: number[] = []): PaletteRoll => ({
  type,
  count,
  locks: [0, 1, 2].map((i) => ({ ...open(), place: lockedPlace.includes(i) })),
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 80 },
    { colour: "#c23d78", strength: 55, x: 50, y: 50 },
    { colour: "#e0744a", strength: 80, x: 80, y: 20 },
  ],
});
const places = (colours: { x: number; y: number }[]) => colours.map(({ x, y }) => [Math.round(x), Math.round(y)]);

describe("a dot on the cover", () => {
  it("in Spotlights, goes where it's put, never past the cover's edge", () => {
    expect(places(moved(dots("spots"), 1, { x: 30, y: 40 }))).toEqual([
      [20, 80],
      [30, 40],
      [80, 20],
    ]);
    expect(places(moved(dots("spots"), 0, { x: -15, y: 130 }))).toEqual([
      [0, 100],
      [50, 50],
      [80, 20],
    ]);
  });

  it("in Bars, mirrors the other end through the middle, from either end, and keeps the middle's share of the line", () => {
    expect(places(moved(dots("bars"), 0, { x: 10, y: 50 }))).toEqual([
      [10, 50],
      [50, 50],
      [90, 50],
    ]);
    expect(places(moved(dots("bars"), 2, { x: 70, y: 0 }))).toEqual([
      [30, 100],
      [50, 50],
      [70, 0],
    ]);
    expect(places(moved(dots("bars", 2), 1, { x: 100, y: 60 }))).toEqual([
      [0, 40],
      [100, 60],
      [80, 20],
    ]);
  });

  it("in Bars, slides a middle colour along the line, never past an end", () => {
    expect(places(moved(dots("bars"), 1, { x: 45, y: 75 }))).toEqual([
      [20, 80],
      [35, 65],
      [80, 20],
    ]);
    expect(places(moved(dots("bars"), 1, { x: 0, y: 100 }))).toEqual([
      [20, 80],
      [20, 80],
      [80, 20],
    ]);
  });

  it("stays put when its place is locked, and in Bars both ends stay when either is", () => {
    const spots = dots("spots", 3, [1]);
    expect(moved(spots, 1, { x: 0, y: 0 })).toBe(spots.colours);
    const bars = dots("bars", 3, [2]);
    expect(canMove(bars, 0)).toBe(false);
    expect(canMove(bars, 1)).toBe(true);
    expect(moved(bars, 0, { x: 0, y: 0 })).toBe(bars.colours);
  });

  it("shows Bars' ends mirrored and the middle on the line, whatever was saved", () => {
    const saved = dots("bars");
    saved.colours[1] = { ...saved.colours[1]!, x: 70, y: 70 };
    saved.colours[2] = { ...saved.colours[2]!, x: 10, y: 10 };
    expect(places(shownPlaces(saved))).toEqual([
      [20, 80],
      [50, 50],
      [80, 20],
    ]);
    expect(shownPlaces(dots("spots", 2))).toHaveLength(2);
  });
});
