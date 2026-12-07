import { describe, expect, it } from "vitest";
import type { PaletteRoll } from "@shared/types/banner-palette.types";
import { canMove, moved } from "./dot-place.util";

const open = () => ({ colour: false, strength: false, place: false });
const dots = (count = 3, lockedPlace: number[] = []): PaletteRoll => ({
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
  it("goes where it's put, ends included, and the others stay", () => {
    for (const i of [0, 1, 2]) {
      const after = places(moved(dots(), i, { x: 33, y: 44 }));
      expect(after[i]).toEqual([33, 44]);
      expect(after.filter((_, k) => k !== i)).toEqual(places(dots().colours).filter((_, k) => k !== i));
    }
  });

  it("never goes past the cover's edge", () => {
    expect(places(moved(dots(), 0, { x: -15, y: 130 }))[0]).toEqual([0, 100]);
  });

  it("stays put when its own place is locked; the others still move", () => {
    const locked = dots(3, [2]);
    expect(canMove(locked, 2)).toBe(false);
    expect(moved(locked, 2, { x: 0, y: 0 })).toBe(locked.colours);
    expect(canMove(locked, 0)).toBe(true);
    expect(places(moved(locked, 0, { x: 5, y: 5 }))[0]).toEqual([5, 5]);
  });
});
