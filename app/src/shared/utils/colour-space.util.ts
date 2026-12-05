import { GAMUT, HALF_TURN, HSL, OKLAB, SRGB, TURN } from "../constants/colour-space.constants";
import type { Matrix, MatrixRow, Oklch, Rgb, Triple } from "../types/colour.types";

const each = ([a, b, c]: Triple, f: (n: number) => number): Triple => [f(a), f(b), f(c)];
const dot = (row: MatrixRow, [a, b, c]: Triple) => row.a * a + row.b * b + row.c * c;
const times = (m: Matrix, v: Triple): Triple => [dot(m.x, v), dot(m.y, v), dot(m.z, v)];
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const hue = (degrees: number) => ((degrees % TURN) + TURN) % TURN;
const radians = (degrees: number) => (degrees * Math.PI) / HALF_TURN;

/** `#rrggbb` (any case) to its channels. */
export function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), SRGB.radix);
  return [(n >> SRGB.redShift) & SRGB.max, (n >> SRGB.greenShift) & SRGB.max, n & SRGB.max];
}

/** Channels to `#rrggbb`, rounded and kept within 0–255. */
export function rgbToHex(rgb: readonly number[]): string {
  const part = (c: number) =>
    Math.round(clamp(c, 0, SRGB.max))
      .toString(SRGB.radix)
      .padStart(SRGB.digits, "0");
  return `#${rgb.map(part).join("")}`;
}

/** `#rrggbb` to HSL: hue in degrees, saturation and lightness in percent. */
export function hexToHsl(hex: string): Triple {
  const [r, g, b] = each(hexToRgb(hex), (c) => c / SRGB.max);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / HSL.halves;
  const d = max - min;
  if (d === 0) return [0, 0, l * HSL.percent];
  const s = d / (1 - Math.abs(HSL.halves * l - 1));
  const sixth =
    max === r
      ? (g - b) / d + (g < b ? HSL.sectors : 0)
      : max === g
        ? (b - r) / d + HSL.greenStart
        : (r - g) / d + HSL.blueStart;
  return [sixth * HSL.sector, s * HSL.percent, l * HSL.percent];
}

/** HSL (degrees, percent, percent) to `#rrggbb`. */
export function hslToHex(h: number, s: number, l: number): string {
  const light = l / HSL.percent;
  const a = (s / HSL.percent) * Math.min(light, 1 - light);
  const f = (start: number) => {
    const k = (start + hue(h) / HSL.twelfth) % HSL.twelfths;
    return (light - a * clamp(Math.min(k - HSL.rise, HSL.fall - k), -1, 1)) * SRGB.max;
  };
  return rgbToHex([f(HSL.redAt), f(HSL.greenAt), f(HSL.blueAt)]);
}

const toLinear = (c: number) => {
  const v = c / SRGB.max;
  return v <= SRGB.linearBelow ? v / SRGB.slope : ((v + SRGB.offset) / (1 + SRGB.offset)) ** SRGB.power;
};
const fromLinear = (v: number) =>
  SRGB.max * (v <= SRGB.encodeBelow ? SRGB.slope * v : (1 + SRGB.offset) * v ** (1 / SRGB.power) - SRGB.offset);

/** `#rrggbb` to OKLab: lightness, then the green–red and blue–yellow axes. */
function hexToOklab(hex: string): Triple {
  return times(OKLAB.toLab, each(times(OKLAB.toLms, each(hexToRgb(hex), toLinear)), Math.cbrt));
}

/** OKLab to linear sRGB, which may fall outside 0–1 when a screen can't show the colour. */
const oklabToLinear = (lab: Triple) =>
  times(
    OKLAB.toRgb,
    each(times(OKLAB.fromLab, lab), (c) => c ** OKLAB.cube),
  );

/** `#rrggbb` to OKLCH. */
export function hexToOklch(hex: string): Oklch {
  const [L, a, b] = hexToOklab(hex);
  return [L, Math.hypot(a, b), hue((Math.atan2(b, a) * HALF_TURN) / Math.PI)];
}

/** OKLCH to `#rrggbb`; a colour a screen can't show keeps its lightness and hue and loses strength until it fits. */
export function oklchToHex(L: number, C: number, H: number): string {
  const rad = radians(hue(H));
  const linearAt = (c: number) => oklabToLinear([L, c * Math.cos(rad), c * Math.sin(rad)]);
  let chroma = Math.max(0, C);
  let rgb = linearAt(chroma);
  while (chroma > 0 && rgb.some((v) => v < -GAMUT.slack || v > 1 + GAMUT.slack)) {
    chroma = Math.max(0, chroma - GAMUT.step);
    rgb = linearAt(chroma);
  }
  return rgbToHex(each(rgb, (v) => fromLinear(clamp(v, 0, 1))));
}
