import type { BannerColours } from "@services/xove-api-service";
import type { BannerLook, BannerSource } from "../types/banner-look.types";
import { bannerPaint } from "./banner-paint.util";
import { generatedColours } from "./generated-colours.util";

/** The colours a banner shows, or would show without its picture: the saved ones, or the ones generated from the code. */
export function shownColours({ colours, code, hue }: BannerSource): BannerColours {
  return colours ?? generatedColours(code, hue);
}

/**
 * What a banner shows (workspace spec 0291): the colours when it's told to, else the kept picture, else the
 * colours (saved or generated). The paint is always given, so the picture has a ground while it loads.
 */
export function bannerLook(source: BannerSource): BannerLook {
  const showsColours = source.shows === "colours" && !!source.colours;
  const image = showsColours ? null : source.banner;
  return { image, paint: bannerPaint(shownColours(source)) };
}
