import { PERCENT } from "@shared/constants/math.constants";
import type { BannerColour } from "@services/xove-api-service";
import { BLEND } from "../constants/banner-blend.constants";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import type { BlendDot } from "../types/banner-blend.types";
import { hexToRgb } from "./colour-space.util";

const RGB = 3;

/** The colours as the blend uses them. */
export function blendDots(colours: BannerColour[]): BlendDot[] {
  return colours.map(({ colour, strength, x, y }) => ({
    x: (x / PERCENT) * BANNER_ASPECT,
    y: y / PERCENT,
    strength: strength / PERCENT,
    rgb: hexToRgb(colour),
  }));
}

/**
 * How far a point is past dot i's side, against each other dot: −1 at dot i, +1 at the other, 0 at the middle of
 * their gradient (moved toward the weaker by strength), never measured over less than the shortest gradient.
 * The pairs are taken together smoothly (the largest, softened), so where three colours meet nothing jumps.
 */
function past(dots: BlendDot[], i: number, X: number, Y: number): number {
  const a = dots[i] as BlendDot;
  const sides = dots
    .filter((_, k) => k !== i)
    .map((b) => {
      const gap = Math.max(Math.hypot(a.x - b.x, a.y - b.y), BLEND.shortest);
      const across = ((X - a.x) ** 2 + (Y - a.y) ** 2 - (X - b.x) ** 2 - (Y - b.y) ** 2) / gap ** 2;
      return across - 2 * BLEND.pull * (a.strength - b.strength);
    });
  if (sides.length === 0) return 0;
  const top = Math.max(...sides);
  return top + BLEND.smooth * Math.log(sides.reduce((sum, e) => sum + Math.exp((e - top) / BLEND.smooth), 0));
}

/**
 * A point's colour (RGB, 0–255): each colour's share falls evenly from 1 at its dot to 0 at the next, and the
 * colours mix in RGB, as a CSS gradient does.
 */
export function blendAt(dots: BlendDot[], X: number, Y: number): number[] {
  const shares = dots.map((_, i) => Math.min(1, Math.max(0, (1 - past(dots, i, X, Y)) / 2)));
  const total = shares.reduce((sum, w) => sum + w, 0);
  const weights = total > 0 ? shares.map((w) => w / total) : shares.map(() => 1 / dots.length);
  return [0, 1, 2].map((c) => dots.reduce((sum, d, i) => sum + (weights[i] ?? 0) * (d.rgb[c] ?? 0), 0));
}

/** The banner's picture: every point's colour, row by row from the top, three numbers (RGB) each. */
export function blendPixels(colours: BannerColour[], width: number = BLEND.width, height: number = BLEND.height) {
  const dots = blendDots(colours);
  const pixels = new Uint8ClampedArray(width * height * RGB);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const rgb = blendAt(dots, ((x + 0.5) / width) * BANNER_ASPECT, (y + 0.5) / height);
      pixels.set(rgb.map(Math.round), (y * width + x) * RGB);
    }
  return pixels;
}
