import type { BannerDraft, SaveStep } from "../../../types/banner-draft.types";
import type { ImageSave } from "../../../types/image-editor.types";
import { savedColours } from "./banner-draft.util";

/** Whether Save can be used: always on Colours; on Image only with a picture to show. */
export function canSave({ tab }: BannerDraft, hasPicture: boolean): boolean {
  return tab === "colours" || hasPicture;
}

/**
 * Save's calls, in order: the picture's new photo or crop, if it changed (on either tab: both are kept), then what
 * shows, with the colours; the tab saved on says which one shows.
 */
export function saveSteps(draft: BannerDraft, picture: ImageSave | null): SaveStep[] {
  const image: SaveStep[] = picture ? [{ kind: "image", save: picture }] : [];
  const shows = draft.tab === "image" ? "image" : "colours";
  return [...image, { kind: "look", look: { shows, colours: savedColours(draft.palette) } }];
}

/** Save's calls from the draft and the image editor: its photo or crop only when it changed. */
export async function bannerSteps(
  draft: BannerDraft,
  image: { changed: boolean; toSave: () => Promise<ImageSave | null> },
): Promise<SaveStep[]> {
  return saveSteps(draft, image.changed ? await image.toSave() : null);
}
