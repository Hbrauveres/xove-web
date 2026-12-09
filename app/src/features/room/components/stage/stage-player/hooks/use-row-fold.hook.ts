import { useMemo } from "react";
import { rootScale } from "@shared/utils/root-scale.util";
import type { RowFit } from "../../../../types/row-fit.types";
import type { RowShape } from "../types/row-fold.types";
import { rowFold } from "../utils/row-fold.util";
import { rowItems } from "../utils/row-items.util";

/**
 * How the controls fit the picture: which buttons fold into "…" and my own buttons' size and place,
 * from the picture's width and Go live's. With the width unknown, nothing folds. The widths are
 * measured; the row's sizes are at 1×, so the measures are brought to 1× (ADR-0132).
 */
export function useRowFold(width: number | null, goLive: number | null, shape: RowShape): RowFit {
  const { mine, settingsOnly, sound, voice, live, held } = shape;
  return useMemo(() => {
    const scale = rootScale();
    const at1x = (px: number | null) => (px === null ? null : px / scale);
    const items = rowItems({ mine, settingsOnly, sound, voice, live, held }, at1x(goLive));
    return rowFold(at1x(width) ?? Number.POSITIVE_INFINITY, items);
  }, [width, goLive, mine, settingsOnly, sound, voice, live, held]);
}
