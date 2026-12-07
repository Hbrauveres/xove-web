import { bannerPaint } from "@shared/utils/banner-paint.util";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { savedColours } from "./banner-draft.util";

/** What the cover paints: on Colours the colours as they'd be saved; on Image nothing (the photo is drawn on it). */
export function coverPaint(draft: BannerDraft): string {
  return draft.tab === "colours" ? bannerPaint(savedColours(draft.palette)) : "none";
}
