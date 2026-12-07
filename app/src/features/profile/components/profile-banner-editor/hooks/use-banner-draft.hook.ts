import { useMemo, useState } from "react";
import type { BannerColour } from "@services/xove-api-service";
import type { BannerSource } from "@shared/types/banner-look.types";
import type { Random } from "@shared/types/banner-palette.types";
import { rollPalette } from "@shared/utils/banner-palette.util";
import { seededRandom } from "@shared/utils/seeded-random.util";
import type { BannerDraft, EditorTab, LockPart } from "../../../types/banner-draft.types";
import { startingDraft, withCount, withLock } from "../utils/banner-draft.util";

/**
 * The banner editor's colours: where it opens, and every change made in them. Nothing reaches the API until Save;
 * closing forgets it. The dice take their numbers from `random` (the browser's own,
 * or a test's).
 */
export function useBannerDraft(source: BannerSource, random: Random = Math.random) {
  const [draft, setDraft] = useState<BannerDraft>(() => startingDraft(source, seededRandom(source.code)));
  // Every call only sets the draft, so they're made once and stay the same.
  const calls = useMemo(() => {
    const palette = (change: (p: BannerDraft["palette"]) => BannerDraft["palette"]) =>
      setDraft((d) => ({ ...d, palette: change(d.palette) }));
    const colour = (index: number, part: Partial<BannerColour>) =>
      palette((p) => ({ ...p, colours: p.colours.map((c, i) => (i === index ? { ...c, ...part } : c)) }));
    return {
      tab: (tab: EditorTab) => setDraft((d) => ({ ...d, tab })),
      /** The Colours tab's calls, named as its props. */
      calls: {
        onCount: (count: number) => palette((p) => withCount(p, count)),
        onRoll: () => palette((p) => ({ ...p, colours: rollPalette(p, random) })),
        onColour: (index: number, hex: string) => colour(index, { colour: hex }),
        onStrength: (index: number, strength: number) => colour(index, { strength }),
        onLock: (index: number, part: LockPart) => palette((p) => withLock(p, index, part)),
      },
      move: (colours: BannerColour[]) => palette((p) => ({ ...p, colours })),
      lock: (index: number, part: LockPart) => palette((p) => withLock(p, index, part)),
    };
  }, [random]);
  return useMemo(() => ({ draft, ...calls }), [draft, calls]);
}
