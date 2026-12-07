import type { BannerColours } from "@services/xove-api-service";
import type { BannerLook, BannerSource } from "../types/banner-look.types";
import { bannerFade } from "./banner-fade.util";
import { bannerPaint } from "./banner-paint.util";
import { generatedColours } from "./generated-colours.util";

/** The colours a banner shows, or would without its picture: the saved ones, else the ones from the code. */
export function shownColours({ colours, code, hue }: BannerSource): BannerColours {
  return colours ?? generatedColours(code, hue);
}

/**
 * What a banner shows: the colours when it's told to, else the kept picture, else the
 * colours (saved or generated). The paint is always given, so the picture has a ground while it loads. The fade
 * darkens over light colours, never over a picture.
 */
export function bannerLook(source: BannerSource): BannerLook {
  const showsColours = source.shows === "colours" && !!source.colours;
  const image = showsColours ? null : source.banner;
  const colours = shownColours(source);
  return { image, paint: bannerPaint(colours), fade: image ? 0 : bannerFade(colours) };
}
