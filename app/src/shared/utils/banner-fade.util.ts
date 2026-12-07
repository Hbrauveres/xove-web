import type { BannerColours } from "@services/xove-api-service";
import { BANNER_FADE } from "../constants/banner-fade.constants";
import { SRGB } from "../constants/colour-space.constants";
import { HALF } from "@shared/constants/math.constants";
import { blendPixels } from "./banner-blend.util";

const RGB = 3; // three numbers a point: red, green, blue

/** A point's HSL lightness, 0 to 1. */
const lightness = (r: number, g: number, b: number) => ((Math.max(r, g, b) + Math.min(r, g, b)) * HALF) / SRGB.max;

/**
 * How much darker the fade under the name gets, 0 to 1: none while the banner there is at most 62% light, then
 * more and more, up to full over white. The colours stay as picked; the shade keeps the white name readable.
 */
export function bannerFade(look: BannerColours): number {
  const { width, height, left, from, lightest } = BANNER_FADE;
  if (look.colours.length === 0) return 0;
  const pixels = blendPixels(look.colours, width, height);
  let light = 0;
  for (let y = Math.floor(height * from); y < height; y++)
    for (let x = 0; x < Math.ceil(width * left); x++) {
      const i = (y * width + x) * RGB;
      const [r = 0, g = 0, b = 0] = pixels.subarray(i, i + RGB);
      light = Math.max(light, lightness(r, g, b));
    }
  return Math.min(1, Math.max(0, (light - lightest) / (1 - lightest)));
}
