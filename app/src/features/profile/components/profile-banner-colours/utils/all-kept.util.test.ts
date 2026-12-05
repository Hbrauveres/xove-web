import { describe, expect, it } from "vitest";
import type { BannerType } from "@services/xove-api-service";
import type { PartLocks, PaletteRoll } from "@shared/types/banner-palette.types";
import { allKept } from "./all-kept.util";

const all = (): PartLocks => ({ colour: true, strength: true, place: true });
const none = (): PartLocks => ({ colour: false, strength: false, place: false });
const palette = (type: BannerType, count: number, locks: PartLocks[]): PaletteRoll => ({
  type,
  count,
  locks,
  colours: [0, 1, 2].map(() => ({ colour: "#7b3fd6", strength: 70, x: 20, y: 30 })),
});

describe("whether everything is kept", () => {
  it("needs every part of every colour in use locked, not the unused ones", () => {
    expect(allKept(palette("spots", 2, [all(), all(), none()]))).toBe(true);
    expect(allKept(palette("spots", 2, [all(), { ...all(), strength: false }, all()]))).toBe(false);
  });

  it("with one colour, needs only its colour locked", () => {
    expect(allKept(palette("spots", 1, [{ ...none(), colour: true }, none(), none()]))).toBe(true);
    expect(allKept(palette("bars", 1, [none(), all(), all()]))).toBe(false);
  });

  it("in Bars, counts both ends' places kept when either is locked", () => {
    const ends = [all(), { ...all(), place: false }];
    expect(allKept(palette("bars", 2, [...ends, none()]))).toBe(true);
    expect(allKept(palette("spots", 2, [...ends, none()]))).toBe(false);
  });
});
