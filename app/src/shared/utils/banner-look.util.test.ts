import { describe, expect, it } from "vitest";
import type { BannerColours } from "@services/xove-api-service";
import { bannerFade } from "./banner-fade.util";
import { bannerPaint } from "./banner-paint.util";
import { bannerLook, shownColours } from "./banner-look.util";
import { generatedColours } from "./generated-colours.util";

const saved = (): BannerColours => ({
  type: "bars",
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 10, y: 80 },
    { colour: "#e0744a", strength: 80, x: 90, y: 20 },
  ],
});
const picture = "/api/people/K7Q4M2XP/banner?v=2";

describe("what a banner shows", () => {
  it("shows the saved colours when told to, even with a picture kept", () => {
    expect(bannerLook({ banner: picture, colours: saved(), shows: "colours", code: "K7Q4M2XP", hue: 10 })).toEqual({
      image: null,
      paint: bannerPaint(saved()),
      fade: bannerFade(saved()),
    });
  });

  it("shows the picture when told to, or when nothing's said (an older API)", () => {
    for (const shows of ["image", null, undefined] as const)
      expect(bannerLook({ banner: picture, colours: saved(), shows, code: "K7Q4M2XP", hue: 10 }).image).toBe(picture);
  });

  it("with neither, shows the colours generated from the person's code", () => {
    const look = bannerLook({ banner: null, code: "K7Q4M2XP", hue: 10 });
    const generated = generatedColours("K7Q4M2XP", 10);
    expect(look).toEqual({ image: null, paint: bannerPaint(generated), fade: bannerFade(generated) });
  });

  it("darkens the fade over light colours, never over a picture", () => {
    const white: BannerColours = { type: "spots", colours: [{ colour: "#ffffff", strength: 70, x: 10, y: 80 }] };
    expect(bannerLook({ banner: null, colours: white, shows: "colours", code: "K7Q4M2XP", hue: 10 }).fade).toBe(1);
    expect(bannerLook({ banner: picture, colours: white, shows: "image", code: "K7Q4M2XP", hue: 10 }).fade).toBe(0);
  });

  it("gives the editor the colours that show, or would: the saved ones, else the generated ones", () => {
    expect(shownColours({ banner: null, colours: saved(), code: "K7Q4M2XP", hue: 10 })).toEqual(saved());
    expect(shownColours({ banner: picture, colours: null, code: "K7Q4M2XP", hue: 10 })).toEqual(
      generatedColours("K7Q4M2XP", 10),
    );
  });
});
