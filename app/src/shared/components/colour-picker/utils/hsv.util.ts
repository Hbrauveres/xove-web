import { hexToRgb, rgbToHex } from "@shared/utils/colour-space.util";
import { HSV } from "../constants/colour-picker.constants";
import type { Hsv } from "../types/colour-picker.types";

/** `#rrggbb` to hue, saturation and brightness. A grey keeps the hue it's given, so the hue bar doesn't jump. */
export function hexToHsv(hex: string, keepHue = 0): Hsv {
  const [r, g, b] = hexToRgb(hex).map((c) => c / HSV.channel);
  const red = r ?? 0;
  const green = g ?? 0;
  const blue = b ?? 0;
  const max = Math.max(red, green, blue);
  const d = max - Math.min(red, green, blue);
  const v = max;
  const s = max === 0 ? 0 : d / max;
  if (d === 0) return { h: keepHue, s, v };
  const sixth =
    max === red
      ? (green - blue) / d + (green < blue ? HSV.sectors : 0)
      : max === green
        ? (blue - red) / d + HSV.greenStart
        : (red - green) / d + HSV.blueStart;
  return { h: sixth * HSV.sixth, s, v };
}

/** Hue, saturation and brightness to `#rrggbb`. */
export function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / HSV.sixth) % HSV.sectors;
    return (v - v * s * Math.max(0, Math.min(k, HSV.rise - k, 1))) * HSV.channel;
  };
  return rgbToHex([f(HSV.redAt), f(HSV.greenAt), f(HSV.blueAt)]);
}
