import type { BannerColour } from "@services/xove-api-service";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import { HALF, PERCENT } from "../constants/math.constants";
import { QUADRATIC, SMOOTHSTEP, SPOTLIGHT } from "../constants/spotlight.constants";
import { hexToOklch, hexToRgb, oklchToHex } from "./colour-space.util";

const CHANNELS = 3;
const RGB = Array.from({ length: CHANNELS }, (_, c) => c);
const square = (n: number) => n * n;
/** Eases at both ends (smoothstep, 3t² − 2t³), so the light has no edge where it starts or stops. */
const smooth = (t: number) => t * t * (SMOOTHSTEP.square - SMOOTHSTEP.cube * t);
/** The nearer root of a t² + b t + c = 0 past zero (the quadratic formula). */
const rootPast = (a: number, b: number, c: number) =>
  (-b + Math.sqrt(square(b) - QUADRATIC.four * a * c)) / (QUADRATIC.two * a);

/** The colour the spotlight fades to at the banner's border: itself, darker, by how far its strength is from 100. */
export function spotlightEdge(colour: string, strength: number): string {
  const [L, C, H] = hexToOklch(colour);
  const keep = SPOTLIGHT.lightFloor + (1 - SPOTLIGHT.lightFloor) * (strength / PERCENT);
  return oklchToHex(L * keep, C * (SPOTLIGHT.chromaFloor + (1 - SPOTLIGHT.chromaFloor) * keep), H);
}

/**
 * One colour's banner as a picture (three numbers, RGB, per point, row by row from the top): the colour at its dot,
 * fading smoothly along the line from the dot to an oval just outside the banner, to its own darker shade. A border
 * of one smooth curve leaves no crease, as separate points would.
 */
export function spotlightPixels(dot: BannerColour, width: number, height: number): Uint8ClampedArray {
  const inner = hexToRgb(dot.colour);
  const outer = hexToRgb(spotlightEdge(dot.colour, dot.strength));
  const a2 = square(BANNER_ASPECT * HALF * Math.SQRT2 * SPOTLIGHT.pastCorners);
  const b2 = square(HALF * Math.SQRT2 * SPOTLIGHT.pastCorners);
  // From the banner's middle: the dot inside the oval, every point a line from it.
  const dx = (dot.x / PERCENT - HALF) * BANNER_ASPECT;
  const dy = dot.y / PERCENT - HALF;
  const inside = square(dx) / a2 + square(dy) / b2 - 1;
  const pixels = new Uint8ClampedArray(width * height * CHANNELS);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const ux = ((x + HALF) / width - HALF) * BANNER_ASPECT - dx;
      const uy = (y + HALF) / height - HALF - dy;
      const A = square(ux) / a2 + square(uy) / b2;
      const B = QUADRATIC.two * ((dx * ux) / a2 + (dy * uy) / b2);
      // Where the line from the dot through this point meets the oval: this point's share of the way there.
      const reach = A > 0 ? rootPast(A, B, inside) : Infinity;
      const share = 1 - smooth(Math.min(1, 1 / reach));
      const at = (y * width + x) * CHANNELS;
      for (const c of RGB) pixels[at + c] = Math.round((inner[c] ?? 0) * share + (outer[c] ?? 0) * (1 - share));
    }
  return pixels;
}
