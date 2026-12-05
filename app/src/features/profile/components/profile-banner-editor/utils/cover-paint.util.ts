import { bannerPaint } from "@shared/utils/banner-paint.util";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { savedColours } from "./banner-draft.util";

/** What the cover shows: on Colours the colours as they'd be saved; on Image the picture, or nothing. */
export function coverPaint(draft: BannerDraft, picture: string | null): string {
  if (draft.tab === "colours") return bannerPaint(savedColours(draft.palette));
  return picture ? `center / cover no-repeat url(${JSON.stringify(picture)})` : "none";
}
