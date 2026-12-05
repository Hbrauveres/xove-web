import { useEffect, useMemo, useState } from "react";
import type { BannerColour, BannerType } from "@services/xove-api-service";
import type { BannerSource } from "@shared/types/banner-look.types";
import type { Random } from "@shared/types/banner-palette.types";
import { rollPalette } from "@shared/utils/banner-palette.util";
import { seededRandom } from "@shared/utils/seeded-random.util";
import type { BannerDraft, EditorTab, LockPart } from "../../../types/banner-draft.types";
import { placed, startingDraft, withLock } from "../utils/banner-draft.util";

/**
 * The banner editor's draft: where it opens, every change made in it, and the picture it would show. Nothing
 * reaches the API until Save; closing forgets it. The dice take their numbers from `random` (the browser's own,
 * or a test's).
 */
export function useBannerDraft(source: BannerSource, random: Random = Math.random) {
  const [draft, setDraft] = useState<BannerDraft>(() => startingDraft(source, seededRandom(source.code)));
  const [cropping, setCropping] = useState(false);
  const cropUrl = useMemo(() => (draft.crop ? URL.createObjectURL(draft.crop) : null), [draft.crop]);
  useEffect(() => () => void (cropUrl && URL.revokeObjectURL(cropUrl)), [cropUrl]);
  const picture = cropUrl ?? (draft.removed ? null : source.banner);
  const palette = (change: (p: BannerDraft["palette"]) => BannerDraft["palette"]) =>
    setDraft((d) => ({ ...d, palette: change(d.palette) }));
  const colour = (index: number, part: Partial<BannerColour>) =>
    palette((p) => ({ ...p, colours: p.colours.map((c, i) => (i === index ? { ...c, ...part } : c)) }));
  return {
    draft,
    picture,
    cropping,
    setCropping,
    tab: (tab: EditorTab) => setDraft((d) => ({ ...d, tab })),
    type: (type: BannerType) => palette((p) => placed({ ...p, type })),
    count: (count: number) => palette((p) => placed({ ...p, count })),
    roll: () => palette((p) => ({ ...p, colours: rollPalette(p, random) })),
    colour: (index: number, hex: string) => colour(index, { colour: hex }),
    strength: (index: number, strength: number) => colour(index, { strength }),
    move: (colours: BannerColour[]) => palette((p) => ({ ...p, colours })),
    lock: (index: number, part: LockPart) => palette((p) => withLock(p, index, part)),
    crop: (crop: Blob) => setDraft((d) => ({ ...d, crop, removed: false })),
    remove: () => setDraft((d) => ({ ...d, crop: null, removed: true })),
  };
}
