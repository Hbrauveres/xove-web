import { HALF, PERCENT } from "@shared/constants/math.constants";
import type { BannerColour } from "@services/xove-api-service";
import { BLEND } from "../constants/banner-blend.constants";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import type { BlendDot } from "../types/banner-blend.types";
import { hexToRgb } from "./colour-space.util";

const CHANNELS = 3;
const RGB = Array.from({ length: CHANNELS }, (_, c) => c);
const square = (n: number) => n * n;

/** The colours as the blend uses them. */
export function blendDots(colours: BannerColour[]): BlendDot[] {
  return colours.map(({ colour, strength, x, y }) => ({
    x: (x / PERCENT) * BANNER_ASPECT,
    y: y / PERCENT,
    strength: strength / PERCENT,
    rgb: hexToRgb(colour),
  }));
}

/** One side of dot a against dot b, as a straight line over the banner: k·(X, Y) + c. */
interface Side {
  kx: number;
  ky: number;
  c: number;
}

/**
 * Where dot a's colour stops against each other dot: −1 at dot a, +1 at the other, 0 at the middle of their
 * gradient (moved toward the weaker by strength), never measured over less than the shortest gradient. Every
 * side is a straight line, so it's worked out once for the whole picture.
 */
function sidesOf(dots: BlendDot[], a: BlendDot): Side[] {
  return dots
    .filter((b) => b !== a)
    .map((b) => {
      const gap2 = square(Math.max(Math.hypot(a.x - b.x, a.y - b.y), BLEND.shortest));
      return {
        kx: (b.x - a.x) / (gap2 * HALF),
        ky: (b.y - a.y) / (gap2 * HALF),
        c: (square(a.x) + square(a.y) - square(b.x) - square(b.y)) / gap2 - BLEND.shift * (a.strength - b.strength),
      };
    });
}

/** How far a point is past a dot's sides, taken together smoothly (the largest, softened): nothing jumps. */
function past(sides: Side[], X: number, Y: number): number {
  if (sides.length === 0) return 0;
  let top = -Infinity;
  for (const s of sides) top = Math.max(top, s.kx * X + s.ky * Y + s.c);
  let sum = 0;
  for (const s of sides) sum += Math.exp((s.kx * X + s.ky * Y + s.c - top) / BLEND.smooth);
  return top + BLEND.smooth * Math.log(sum);
}

/** Each colour's share at a point, into `weights`: from 1 at its dot to 0 at the next, the shares adding to 1. */
function sharesAt(allSides: Side[][], X: number, Y: number, weights: Float64Array) {
  let total = 0;
  allSides.forEach((sides, i) => {
    const w = Math.min(1, Math.max(0, (1 - past(sides, X, Y)) * HALF));
    weights[i] = w;
    total += w;
  });
  weights.forEach((w, i) => (weights[i] = total > 0 ? w / total : 1 / weights.length));
}

/**
 * A point's colour (RGB, 0–255): each colour's share falls evenly from 1 at its dot to 0 at the next, and the
 * colours mix in RGB, as a CSS gradient does.
 */
export function blendAt(dots: BlendDot[], X: number, Y: number): number[] {
  const weights = new Float64Array(dots.length);
  sharesAt(
    dots.map((a) => sidesOf(dots, a)),
    X,
    Y,
    weights,
  );
  return RGB.map((c) => dots.reduce((sum, d, i) => sum + (weights[i] ?? 0) * (d.rgb[c] ?? 0), 0));
}

/** The banner's picture: every point's colour, row by row from the top, three numbers (RGB) each. */
export function blendPixels(colours: BannerColour[], width: number = BLEND.width, height: number = BLEND.height) {
  const dots = blendDots(colours);
  const allSides = dots.map((a) => sidesOf(dots, a));
  const weights = new Float64Array(dots.length);
  const pixels = new Uint8ClampedArray(width * height * RGB.length);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      sharesAt(allSides, ((x + HALF) / width) * BANNER_ASPECT, (y + HALF) / height, weights);
      const at = (y * width + x) * RGB.length;
      for (const c of RGB) {
        let sum = 0;
        dots.forEach((d, i) => (sum += (weights[i] ?? 0) * (d.rgb[c] ?? 0)));
        pixels[at + c] = Math.round(sum);
      }
    }
  return pixels;
}
