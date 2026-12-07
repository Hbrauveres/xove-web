import { describe, expect, it } from "vitest";
import type { BannerColour, BannerColours } from "@services/xove-api-service";
import { bannerFade } from "./banner-fade.util";

const colour = (c: string, x: number, y: number, strength = 50): BannerColour => ({ colour: c, strength, x, y });
const look = (...colours: BannerColour[]): BannerColours => ({ type: "spots", colours });

describe("the fade under the name", () => {
  it("stays as today while the banner under the name is at most 62% light", () => {
    expect(bannerFade(look(colour("#7b3fd6", 20, 30)))).toBe(0);
    expect(bannerFade(look(colour("#7a2bd8", 10, 80), colour("#e0502a", 80, 20)))).toBe(0);
  });

  it("starts just past 62% light: a grey just under gives none, one just over a little", () => {
    expect(bannerFade(look(colour("#9e9e9e", 20, 80)))).toBe(0);
    expect(bannerFade(look(colour("#a0a0a0", 20, 80)))).toBeGreaterThan(0);
  });

  it("is darkest over white, and in between over a light colour", () => {
    expect(bannerFade(look(colour("#ffffff", 20, 30)))).toBe(1);
    const light = bannerFade(look(colour("#ffd9a0", 20, 30)));
    expect(light).toBeGreaterThan(0);
    expect(light).toBeLessThan(1);
  });

  it("measures under the name only: white far from it changes nothing", () => {
    expect(bannerFade(look(colour("#ffffff", 95, 5), colour("#3a1a6a", 10, 90)))).toBe(0);
    expect(bannerFade(look(colour("#ffffff", 10, 90), colour("#3a1a6a", 95, 5)))).toBe(1);
  });
});
