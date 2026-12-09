import type { BannerColours } from "@services/xove-api-service";
import { BLEND } from "../constants/banner-blend.constants";
import { blendPixels } from "./banner-blend.util";
import { bitmapUrl } from "./bitmap.util";
import { hexToRgb, rgbToHex } from "./colour-space.util";
import { PERCENT } from "../constants/math.constants";
import { spotlightPixels } from "./spotlight-pixels.util";

/**
 * A banner's colours as a CSS background: one colour plain at full strength, a spotlight under it (workspace spec
 * 0296); two or three a gradient from dot to dot, both computed as
 * a small picture stretched to the banner (a CSS gradient can't put three stops anywhere). Only colours rebuilt
 * from their numbers reach the CSS, never the text as it came.
 */
export function bannerPaint(look: BannerColours): string {
  const [first] = look.colours;
  if (!first) return "none";
  if (look.colours.length === 1) {
    if (first.strength >= PERCENT) return rgbToHex(hexToRgb(first.colour));
    const url = bitmapUrl(spotlightPixels(first, BLEND.width, BLEND.height), BLEND.width, BLEND.height);
    return `center / 100% 100% no-repeat url("${url}")`;
  }
  const url = bitmapUrl(blendPixels(look.colours), BLEND.width, BLEND.height);
  return `center / 100% 100% no-repeat url("${url}")`;
}
