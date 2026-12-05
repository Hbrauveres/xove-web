import type { BannerColours } from "@services/xove-api-service";
import { COLOURS } from "@shared/constants/banner-palette.constants";
import { GENERATED } from "@shared/constants/generated-colours.constants";
import type { BannerSource } from "@shared/types/banner-look.types";
import type { PaletteRoll, PartLocks, Random } from "@shared/types/banner-palette.types";
import { bannerLook, shownColours } from "@shared/utils/banner-look.util";
import { rollPalette } from "@shared/utils/banner-palette.util";
import { shownPlaces } from "../../../utils/dot-place.util";
import type { BannerDraft, LockPart } from "../../../types/banner-draft.types";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const kept = (): PartLocks => ({ colour: true, strength: true, place: true });

/** The palette with its dots where they show: in Bars, the ends mirrored and the middle on the line. */
export function placed(palette: PaletteRoll): PaletteRoll {
  const places = shownPlaces(palette);
  return { ...palette, colours: palette.colours.map((c, i) => ({ ...c, ...(places[i] ?? c) })) };
}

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
      type: "spots",
      count: COLOURS,
      colours: GENERATED.blank.map((blank, i) => shown.colours[i] ?? blank),
      locks: GENERATED.blank.map((_, i) => (i < count ? kept() : open())),
    },
    random,
  );
  const palette = placed({ type: shown.type, count, colours, locks: GENERATED.blank.map(open) });
  return { tab: bannerLook(source).image ? "image" : "colours", palette, crop: null, removed: false };
}

/** A lock pressed: in Bars, an end's place lock keeps both ends, since they mirror each other. */
export function withLock(palette: PaletteRoll, index: number, part: LockPart): PaletteRoll {
  const last = palette.count - 1;
  const value = !palette.locks[index]?.[part];
  const endPlace = part === "place" && palette.type === "bars" && last > 0 && (index === 0 || index === last);
  const locks = palette.locks.map((l, i) =>
    i === index || (endPlace && i === last - index) ? { ...l, [part]: value } : l,
  );
  return { ...palette, locks };
}

/** The colours Save keeps: the ones in use, where they show. */
export function savedColours(palette: PaletteRoll): BannerColours {
  return { type: palette.type, colours: placed(palette).colours.slice(0, palette.count) };
}
