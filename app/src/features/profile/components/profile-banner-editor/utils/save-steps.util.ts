import type { BannerDraft, SaveStep } from "../../../types/banner-draft.types";
import { savedColours } from "./banner-draft.util";

/** Whether Save can be used: always on Colours; on Image only with a picture to show. */
export function canSave({ tab, crop, removed }: BannerDraft, hadPicture: boolean): boolean {
  return tab === "colours" || !!crop || (hadPicture && !removed);
}

/**
 * Save's calls, in order: a new picture (which replaces the kept one) or the kept one removed, then what shows,
 * with the colours, so both are kept and the tab saved on says which one shows.
 */
export function saveSteps(draft: BannerDraft, hadPicture: boolean): SaveStep[] {
  const picture: SaveStep[] = draft.crop
    ? [{ kind: "upload", crop: draft.crop }]
    : draft.removed && hadPicture
      ? [{ kind: "remove" }]
      : [];
  const shows = draft.tab === "image" ? "image" : "colours";
  return [...picture, { kind: "look", look: { shows, colours: savedColours(draft.palette) } }];
}
