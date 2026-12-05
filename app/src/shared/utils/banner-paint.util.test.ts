import { describe, expect, it } from "vitest";
import type { BannerColour, BannerColours } from "@services/xove-api-service";
import { bannerPaint, deepened } from "./banner-paint.util";
import { hexToHsl } from "./colour-space.util";

const colour = (c: string, x: number, y: number, strength = 70): BannerColour => ({ colour: c, strength, x, y });
const look = (type: BannerColours["type"], ...colours: BannerColour[]): BannerColours => ({ type, colours });

describe("a banner's paint", () => {
  it("is one plain colour with one colour, in either type", () => {
    expect(bannerPaint(look("spots", colour("#7b3fd6", 20, 30)))).toBe("#7b3fd6");
    expect(bannerPaint(look("bars", colour("#7b3fd6", 20, 30)))).toBe("#7b3fd6");
  });

  it("draws a very light colour deeper, so the name stays readable, and leaves a deep one alone", () => {
    expect(hexToHsl(deepened("#ffffff"))[2]).toBeCloseTo(62, 0);
    expect(hexToHsl(deepened("#fff9c4"))[2]).toBeCloseTo(62, 0);
    expect(deepened("#7b3fd6")).toBe("#7b3fd6");
    // Only a colour rebuilt from its numbers reaches the CSS, never the text as it came.
    expect(deepened("#7B3FD6")).toBe("#7b3fd6");
    expect(deepened("#fff;background:url(x)")).toMatch(/^#[0-9a-f]{6}$/);
    expect(bannerPaint(look("spots", colour("#ffffff", 0, 0)))).toBe(deepened("#ffffff"));
  });

  it("lights each colour where it sits, stronger and wider with its strength, over a ground of the colours", () => {
    const paint = bannerPaint(look("spots", colour("#7b3fd6", 20, 30, 0), colour("#e0744a", 70, 40, 100)));
    expect(paint.match(/radial-gradient/g)).toHaveLength(2);
    expect(paint).toContain("ellipse 55% 100% at 20% 30%");
    expect(paint).toContain("ellipse 85% 140% at 70% 40%");
    expect(paint).toMatch(/linear-gradient\([\d.-]+deg in oklab, (#[0-9a-f]{6} [\d.-]+%(, )?){4}\)$/);
  });

  it("dims a light smoothly with its strength, to nothing at 0, with no edge in its fade", () => {
    const alphas = (strength: number) => {
      const paint = bannerPaint(look("spots", colour("#7b3fd6", 20, 30, strength), colour("#e0744a", 70, 40)));
      const first = paint.slice(0, paint.indexOf("), radial-gradient"));
      return [...first.matchAll(/,([\d.]+)\) /g)].map((m) => Number(m[1]));
    };
    expect(alphas(0).every((a) => a === 0)).toBe(true);
    const lit = alphas(70);
    expect(lit[0]).toBeGreaterThan(0.85);
    expect(lit.at(-1)).toBe(0);
    // Each step of the fade drops by less than the one before: one smooth curve, no bend.
    const drops = lit.slice(1).map((a, i) => lit[i]! - a);
    for (let i = 1; i < drops.length; i++) expect(drops[i]!).toBeLessThanOrEqual(drops[i - 1]! + 0.01);
    expect(alphas(30)[0]).toBeLessThan(lit[0]!);
  });

  it("with no light, still covers the banner with the colours, darker, following the dots", () => {
    const dim = (x1: number, x2: number) =>
      bannerPaint(look("spots", colour("#7b3fd6", x1, 50, 0), colour("#e0744a", x2, 50, 0))).split(
        "linear-gradient",
      )[1];
    expect(dim(10, 90)).toMatch(/^\(90\.0deg/);
    expect(dim(90, 10)).toMatch(/^\(-90\.0deg/);
    // The ground's colours are the colours, darker.
    expect(dim(10, 90)).not.toContain("#7b3fd6");
  });

  it("runs Bars from the first colour's dot to the last's, at the angle between them on a 3 : 1 banner", () => {
    const across = bannerPaint(look("bars", colour("#7b3fd6", 10, 50), colour("#e0744a", 90, 50)));
    expect(across).toMatch(
      /^linear-gradient\(90\.0deg in oklab, #7b3fd6 \S+%, #7b3fd6 \S+%, #e0744a \S+%, #e0744a \S+%\)$/,
    );
    const up = bannerPaint(look("bars", colour("#7b3fd6", 50, 90), colour("#e0744a", 50, 10)));
    expect(up).toMatch(/^linear-gradient\(0\.0deg/);
    // Turned around, the colours swap ends.
    const back = bannerPaint(look("bars", colour("#7b3fd6", 90, 50), colour("#e0744a", 10, 50)));
    expect(back).toMatch(/^linear-gradient\(-90\.0deg/);
  });

  it("puts a middle colour where its dot sits along the line, in order", () => {
    const paint = bannerPaint(
      look("bars", colour("#111111", 10, 50), colour("#222222", 90, 50), colour("#333333", 30, 50)),
    );
    const order = [...paint.matchAll(/#(\d)\1{5}/g)].map((m) => m[1]);
    expect(order).toEqual(["1", "1", "3", "3", "2", "2"]);
  });

  it("never lets two close colours' bands meet, so they always blend", () => {
    const paint = bannerPaint(
      look("bars", colour("#111111", 40, 50, 100), colour("#222222", 60, 50, 100), colour("#333333", 42, 50, 100)),
    );
    const stops = [...paint.matchAll(/ (-?[\d.]+)%/g)].map((m) => Number(m[1]));
    for (let i = 1; i < stops.length; i++) expect(stops[i]).toBeGreaterThanOrEqual(stops[i - 1]!);
    // Between colour 1's band and the middle's, a gap is left to blend in.
    expect(stops[2]! - stops[1]!).toBeGreaterThan(0);
  });

  it("is built from numbers and #rrggbb only: nothing else reaches the CSS", () => {
    const paint = bannerPaint(
      look("spots", colour("#7b3fd6", 20, 30), colour("#e0744a", 70, 40), colour("#2fc1c9", 45, 80)),
    );
    expect(paint).toMatch(/^[a-z0-9#%.,()\- ]+$/);
  });
});
