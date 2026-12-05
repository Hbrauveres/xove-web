import { describe, expect, it } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "@shared/types/banner-palette.types";
import { seededRandom } from "@shared/utils/seeded-random.util";
import { placed, savedColours, startingDraft, withLock } from "./banner-draft.util";

const violet: BannerColour = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const coral: BannerColour = { colour: "#e0744a", strength: 80, x: 70, y: 40 };
const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const palette = (type: PaletteRoll["type"], count: number, colours: BannerColour[]): PaletteRoll => ({
  type,
  count,
  colours,
  locks: [open(), open(), open()],
});
const source = { banner: null, code: "K7Q4M2XP", hue: 270 };

describe("where the editor opens", () => {
  it("opens on the saved colours, keeping them as they are, with three to choose from", () => {
    const draft = startingDraft({ ...source, colours: { type: "spots", colours: [violet, coral] } }, seededRandom("x"));
    expect(draft.tab).toBe("colours");
    expect(draft.palette.count).toBe(2);
    expect(draft.palette.colours.slice(0, 2)).toEqual([violet, coral]);
    expect(draft.palette.colours).toHaveLength(3);
    expect(draft.palette.locks.every((l) => !l.colour && !l.strength && !l.place)).toBe(true);
  });

  it("opens on the picture's tab when the picture shows, and on the colours when they're told to show", () => {
    const banner = "/api/people/K7Q4M2XP/banner?v=2";
    const colours = { type: "spots" as const, colours: [violet] };
    expect(startingDraft({ ...source, banner }, seededRandom("x")).tab).toBe("image");
    expect(startingDraft({ ...source, banner, colours, shows: "colours" }, seededRandom("x")).tab).toBe("colours");
  });

  it("opens on the generated banner for someone who never chose one", () => {
    const a = startingDraft(source, seededRandom("x"));
    const b = startingDraft(source, seededRandom("y"));
    expect(a.palette.colours.slice(0, a.palette.count)).toEqual(b.palette.colours.slice(0, b.palette.count));
  });
});

describe("a lock pressed", () => {
  it("toggles that part of that colour only", () => {
    const locked = withLock(palette("spots", 2, [violet, coral, violet]), 1, "strength");
    expect(locked.locks.map((l) => l.strength)).toEqual([false, true, false]);
    expect(withLock(locked, 1, "strength").locks[1]?.strength).toBe(false);
  });

  it("in Bars, keeps both ends' places from either end, but a middle's alone", () => {
    const bars = palette("bars", 3, [violet, coral, violet]);
    expect(withLock(bars, 2, "place").locks.map((l) => l.place)).toEqual([true, false, true]);
    expect(withLock(bars, 1, "place").locks.map((l) => l.place)).toEqual([false, true, false]);
  });
});

describe("the colours Save keeps", () => {
  it("are the ones in use, in Bars with the last end mirrored", () => {
    const saved = savedColours(palette("bars", 2, [violet, coral, violet]));
    expect(saved.type).toBe("bars");
    expect(saved.colours).toEqual([violet, { ...coral, x: 80, y: 70 }]);
  });

  it("leave Spotlights' places as they are", () => {
    expect(placed(palette("spots", 2, [violet, coral, violet])).colours[1]).toEqual(coral);
  });
});
