import { describe, expect, it } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "@shared/types/banner-palette.types";
import { seededRandom } from "@shared/utils/seeded-random.util";
import { BANNER_ASPECT } from "@shared/constants/banner-paint.constants";
import { savedColours, startingDraft, withCount, withLock } from "./banner-draft.util";

const violet: BannerColour = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const coral: BannerColour = { colour: "#e0744a", strength: 80, x: 70, y: 40 };
const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const palette = (count: number, colours: BannerColour[]): PaletteRoll => ({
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
    const locked = withLock(palette(2, [violet, coral, violet]), 1, "strength");
    expect(locked.locks.map((l) => l.strength)).toEqual([false, true, false]);
    expect(withLock(locked, 1, "strength").locks[1]?.strength).toBe(false);
  });
});

describe("the colours Save keeps", () => {
  it("are the ones in use, where they are, always sent as spots", () => {
    const saved = savedColours(palette(2, [violet, coral, violet]));
    expect(saved).toEqual({ type: "spots", colours: [violet, coral] });
  });
});

describe("more colours chosen", () => {
  it("gives each colour that comes into play the emptiest spot, never on a dot in use", () => {
    const close = { ...coral, x: 25, y: 35 };
    const three = withCount(palette(2, [violet, close, { ...violet, x: 24, y: 34 }]), 3);
    expect(three.count).toBe(3);
    expect(three.colours.slice(0, 2)).toEqual([violet, close]);
    const added = three.colours[2]!;
    for (const d of [violet, close])
      expect(Math.hypot(added.x - d.x, (added.y - d.y) / BANNER_ASPECT)).toBeGreaterThanOrEqual(25);
  });

  it("places each new one in turn, from one colour to three", () => {
    const [, second, third] = withCount(palette(1, [violet, violet, violet]), 3).colours;
    expect(second).not.toMatchObject({ x: violet.x, y: violet.y });
    expect(third).not.toMatchObject({ x: second!.x, y: second!.y });
  });

  it("leaves a colour whose place is locked where it is, and fewer colours as they were", () => {
    const locked = { ...palette(2, [violet, coral, violet]), locks: [open(), open(), { ...open(), place: true }] };
    expect(withCount(locked, 3).colours[2]).toEqual(violet);
    expect(withCount(palette(3, [violet, coral, violet]), 1).colours).toEqual([violet, coral, violet]);
  });
});
