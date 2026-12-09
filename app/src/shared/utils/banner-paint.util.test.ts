import { describe, expect, it } from "vitest";
import type { BannerColour, BannerColours } from "@services/xove-api-service";
import { BLEND } from "../constants/banner-blend.constants";
import { blendPixels } from "./banner-blend.util";
import { bitmapUrl } from "./bitmap.util";
import { bannerPaint } from "./banner-paint.util";
import { spotlightPixels } from "./spotlight-pixels.util";

const colour = (c: string, x: number, y: number, strength = 70): BannerColour => ({ colour: c, strength, x, y });
const look = (type: BannerColours["type"], ...colours: BannerColour[]): BannerColours => ({ type, colours });

describe("a banner's paint", () => {
  it("is one plain colour with one colour at full strength, as picked, white included", () => {
    expect(bannerPaint(look("spots", colour("#7b3fd6", 20, 30, 100)))).toBe("#7b3fd6");
    expect(bannerPaint(look("spots", colour("#FFFFFF", 20, 30, 100)))).toBe("#ffffff");
  });

  it("draws one colour under full strength as its spotlight, stretched to the banner", () => {
    const one = colour("#7b3fd6", 20, 30, 40);
    expect(bannerPaint(look("spots", one))).toBe(
      `center / 100% 100% no-repeat url("${bitmapUrl(spotlightPixels(one, BLEND.width, BLEND.height), BLEND.width, BLEND.height)}")`,
    );
  });

  it("only lets a colour rebuilt from its numbers reach the CSS", () => {
    expect(bannerPaint(look("spots", colour("#fff;background:url(x)", 0, 0, 100)))).toMatch(/^#[0-9a-f]{6}$/);
    expect(bannerPaint(look("spots", colour("#fff;background:url(x)", 0, 0, 10)))).toMatch(
      /^center \/ 100% 100% no-repeat url\("data:image\/bmp;base64,[A-Za-z0-9+/=]+"\)$/,
    );
  });

  it("draws two or three colours as the blend's picture, stretched to the banner", () => {
    const colours = [colour("#7b3fd6", 20, 30), colour("#e0744a", 70, 40), colour("#2ec4b6", 90, 90)];
    const paint = bannerPaint(look("spots", ...colours));
    expect(paint).toBe(
      `center / 100% 100% no-repeat url("${bitmapUrl(blendPixels(colours), BLEND.width, BLEND.height)}")`,
    );
  });

  it("draws saved Bars as the same blend: the type changes nothing", () => {
    const colours = [colour("#7b3fd6", 20, 30), colour("#e0744a", 70, 40)];
    expect(bannerPaint(look("bars", ...colours))).toBe(bannerPaint(look("spots", ...colours)));
  });

  it("is none with no colour", () => {
    expect(bannerPaint(look("spots"))).toBe("none");
  });
});
