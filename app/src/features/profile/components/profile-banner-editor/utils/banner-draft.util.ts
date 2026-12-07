import type { BannerColours } from "@services/xove-api-service";
import { COLOURS } from "@shared/constants/banner-palette.constants";
import { GENERATED } from "@shared/constants/generated-colours.constants";
import type { BannerSource } from "@shared/types/banner-look.types";
import type { PaletteRoll, PartLocks, Random } from "@shared/types/banner-palette.types";
import { bannerLook, shownColours } from "@shared/utils/banner-look.util";
import { rollPalette } from "@shared/utils/banner-palette.util";
import { emptiestSpot } from "./emptiest-spot.util";
import type { BannerDraft, LockPart } from "../../../types/banner-draft.types";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const kept = (): PartLocks => ({ colour: true, strength: true, place: true });

/**
 * Where the editor opens: on what the banner shows now (the picture's tab, or the colours, saved or generated).
 * The palette always has three colours: the ones past the count are rolled to match the shown ones, so choosing
 * more colours adds ones that belong. Nothing is locked.
 */
export function startingDraft(source: BannerSource, random: Random): BannerDraft {
  const shown = shownColours(source);
  const count = shown.colours.length;
  const colours = rollPalette(
    {
      count: COLOURS,
      colours: GENERATED.blank.map((blank, i) => shown.colours[i] ?? blank),
      locks: GENERATED.blank.map((_, i) => (i < count ? kept() : open())),
    },
    random,
  );
  const palette = { count, colours, locks: GENERATED.blank.map(open) };
  return { tab: bannerLook(source).image ? "image" : "colours", palette, crop: null, removed: false };
}

/** A lock pressed or released. */
export function withLock(palette: PaletteRoll, index: number, part: LockPart): PaletteRoll {
  const locks = palette.locks.map((l, i) => (i === index ? { ...l, [part]: !l[part] } : l));
  return { ...palette, locks };
}

/**
 * How many colours are in use, changed: each colour that comes into play gets the emptiest spot of the cover, away
 * from the dots already in use, unless its place is locked.
 */
export function withCount(palette: PaletteRoll, count: number): PaletteRoll {
  const colours = [...palette.colours];
  for (let i = palette.count; i < count; i++) {
    const colour = colours[i];
    if (colour && !palette.locks[i]?.place) colours[i] = { ...colour, ...emptiestSpot(colours.slice(0, i)) };
  }
  return { ...palette, count, colours };
}

/** The colours Save keeps: the ones in use. The API still asks for a type: always `spots`. */
export function savedColours(palette: PaletteRoll): BannerColours {
  return { type: "spots", colours: palette.colours.slice(0, palette.count) };
}
