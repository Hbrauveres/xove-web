import { GAMUT, OKLAB, SRGB, TURN } from "../constants/colour-space.constants";
import type { Oklch, Rgb } from "../types/colour.types";

type Matrix = readonly (readonly number[])[];
const times = (m: Matrix, v: readonly number[]) =>
  m.map((row) => row.reduce((sum, k, i) => sum + k * (v[i] ?? 0), 0)) as Rgb;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const hue = (degrees: number) => ((degrees % TURN) + TURN) % TURN;

/** `#rrggbb` (any case) to its channels. */
export function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Channels to `#rrggbb`, rounded and kept within 0–255. */
export function rgbToHex(rgb: Rgb): string {
  return `#${rgb
    .map((c) =>
      Math.round(clamp(c, 0, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** `#rrggbb` to HSL: hue in degrees, saturation and lightness in percent. */
export function hexToHsl(hex: string): Rgb {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255) as Rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

/** HSL (degrees, percent, percent) to `#rrggbb`. */
export function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + hue(h) / 30) % 12;
    return (l / 100 - a * clamp(Math.min(k - 3, 9 - k), -1, 1)) * 255;
  };
  return rgbToHex([f(0), f(8), f(4)]);
}

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= SRGB.linearBelow ? v / SRGB.slope : ((v + SRGB.offset) / (1 + SRGB.offset)) ** SRGB.power;
};
const fromLinear = (v: number) =>
  255 * (v <= SRGB.encodeBelow ? SRGB.slope * v : (1 + SRGB.offset) * v ** (1 / SRGB.power) - SRGB.offset);

/** `#rrggbb` to OKLab: lightness, then the green–red and blue–yellow axes. */
export function hexToOklab(hex: string): Rgb {
  const lms = times(OKLAB.toLms, hexToRgb(hex).map(toLinear)).map(Math.cbrt);
  return times(OKLAB.toLab, lms);
}

/** OKLab to linear sRGB, which may fall outside 0–1 when a screen can't show the colour. */
const oklabToLinear = (lab: readonly number[]) =>
  times(
    OKLAB.toRgb,
    times(OKLAB.fromLab, lab).map((c) => c ** 3),
  );

/** `#rrggbb` to OKLCH. */
export function hexToOklch(hex: string): Oklch {
  const [L, a, b] = hexToOklab(hex);
  return [L, Math.hypot(a, b), hue((Math.atan2(b, a) * 180) / Math.PI)];
}

/** OKLCH to `#rrggbb`; a colour a screen can't show keeps its lightness and hue and loses strength until it fits. */
export function oklchToHex(L: number, C: number, H: number): string {
  const rad = (hue(H) * Math.PI) / 180;
  const linearAt = (c: number) => oklabToLinear([L, c * Math.cos(rad), c * Math.sin(rad)]);
  let chroma = Math.max(0, C);
  let rgb = linearAt(chroma);
  while (chroma > 0 && rgb.some((v) => v < -GAMUT.slack || v > 1 + GAMUT.slack)) {
    chroma = Math.max(0, chroma - GAMUT.step);
    rgb = linearAt(chroma);
  }
  return rgbToHex(rgb.map((v) => fromLinear(clamp(v, 0, 1))) as Rgb);
}
