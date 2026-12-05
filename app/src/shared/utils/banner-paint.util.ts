import type { BannerColour, BannerColours } from "@services/xove-api-service";
import { BAND, BANNER_ASPECT, DEEPEST_LIGHT, SPOT } from "../constants/banner-paint.constants";
import type { Rgb } from "../types/colour.types";
import { hexToHsl, hexToRgb, hslToHex, rgbToHex } from "./colour-space.util";

const whole = (n: number) => n.toFixed(0);
const tenth = (n: number) => n.toFixed(1);
const rgba = (hex: string, alpha: number) => `rgba(${hexToRgb(hex).join(",")},${Math.min(1, alpha).toFixed(2)})`;

/** A colour as a banner draws it: a very light one a little deeper, so the white name on it stays readable. */
export function deepened(hex: string): string {
  const [h, s, l] = hexToHsl(hex);
  return l > DEEPEST_LIGHT ? hslToHex(h, s, DEEPEST_LIGHT) : hex.toLowerCase();
}

/** Spotlights: a soft light at each colour's place, as bright as its strength (none at 0), over a gradient of the colours, darker. */
function spotlights(colours: BannerColour[]): string {
  const lights = colours.map(({ colour, strength, x, y }) => {
    const k = strength / 100;
    const c = deepened(colour);
    const size = `${whole(SPOT.width.base + SPOT.width.grow * k)}% ${whole(SPOT.height.base + SPOT.height.grow * k)}%`;
    const peak = Math.min(1, SPOT.brightness * k);
    const fade = Array.from({ length: SPOT.fadeStops }, (_, i) => {
      const t = i / (SPOT.fadeStops - 1);
      return `${rgba(c, peak * (1 - t) ** SPOT.fadePower)} ${whole(t * 100)}%`;
    });
    return `radial-gradient(ellipse ${size} at ${whole(x)}% ${whole(y)}%, ${fade.join(", ")})`;
  });
  const ground = colours.map(({ colour }) =>
    rgbToHex(hexToRgb(deepened(colour)).map((v) => v * SPOT.groundShare) as Rgb),
  );
  return [...lights, `linear-gradient(${SPOT.groundAngle}deg in oklab, ${ground.join(", ")})`].join(", ");
}

/**
 * Bars: one gradient from the first colour's dot to the last's, on a 3 : 1 banner; a middle colour sits where its
 * dot falls along the line. Each colour holds a flat band (wider with its strength), never more than a share of the
 * gap to its neighbours, so even close colours blend.
 */
function bars(colours: BannerColour[]): string {
  const at = ({ x, y }: BannerColour) => ({ x: (x / 100) * BANNER_ASPECT, y: y / 100 });
  const a = at(colours[0]!);
  const b = at(colours.at(-1)!);
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const length = Math.hypot(vx, vy) || 1;
  const angle = Math.atan2(vx, -vy);
  // CSS's gradient line for this angle runs corner to corner through the middle: its length, then where a point falls on it.
  const line = Math.abs(BANNER_ASPECT * Math.sin(angle)) + Math.abs(Math.cos(angle));
  const along = (p: { x: number; y: number }) =>
    (((p.x - BANNER_ASPECT / 2) * vx + (p.y - 0.5) * vy) / length / line + 0.5) * 100;
  const placed = colours.map((c) => ({ colour: deepened(c.colour), strength: c.strength, t: along(at(c)) }));
  placed.sort((p, q) => p.t - q.t);
  const stops = placed.flatMap((p, i) => {
    const before = i > 0 ? p.t - placed[i - 1]!.t : Infinity;
    const after = i < placed.length - 1 ? placed[i + 1]!.t - p.t : Infinity;
    const half = Math.min((BAND.halfWidth * p.strength) / 100, BAND.gapShare * Math.min(before, after));
    return [`${p.colour} ${tenth(p.t - half)}%`, `${p.colour} ${tenth(p.t + half)}%`];
  });
  return `linear-gradient(${tenth((angle * 180) / Math.PI)}deg in oklab, ${stops.join(", ")})`;
}

/** A banner's colours as a CSS background: one plain colour, Spotlights, or Bars. */
export function bannerPaint(look: BannerColours): string {
  if (look.colours.length === 1) return deepened(look.colours[0]!.colour);
  return look.type === "bars" ? bars(look.colours) : spotlights(look.colours);
}
