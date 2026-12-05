import { HALF, PERCENT } from "@shared/constants/math.constants";
import type { BannerColour, BannerColours } from "@services/xove-api-service";
import { ALPHA_DECIMALS, BAND, BANNER_ASPECT, DEEPEST_LIGHT, SPOT } from "../constants/banner-paint.constants";
import { HALF_TURN } from "../constants/colour-space.constants";
import { hexToHsl, hexToRgb, hslToHex, rgbToHex } from "./colour-space.util";

type Point = { x: number; y: number };
type Placed = { colour: string; strength: number; t: number };

const whole = (n: number) => n.toFixed(0);
const tenth = (n: number) => n.toFixed(1);
const rgba = (hex: string, alpha: number) =>
  `rgba(${hexToRgb(hex).join(",")},${Math.min(1, alpha).toFixed(ALPHA_DECIMALS)})`;

/** A colour as a banner draws it: a very light one a little deeper, so the white name on it stays readable. */
export function deepened(hex: string): string {
  const [h, s, l] = hexToHsl(hex);
  return l > DEEPEST_LIGHT ? hslToHex(h, s, DEEPEST_LIGHT) : rgbToHex(hexToRgb(hex));
}

/** One soft light: as bright as its strength (none at 0), fading along one smooth curve. */
function light({ colour, strength, x, y }: BannerColour): string {
  const k = strength / PERCENT;
  const c = deepened(colour);
  const size = `${whole(SPOT.width.base + SPOT.width.grow * k)}% ${whole(SPOT.height.base + SPOT.height.grow * k)}%`;
  const peak = Math.min(1, SPOT.brightness * k);
  const fade = Array.from({ length: SPOT.fadeStops }, (_, i) => {
    const t = i / (SPOT.fadeStops - 1);
    return `${rgba(c, peak * (1 - t) ** SPOT.fadePower)} ${whole(t * PERCENT)}%`;
  });
  return `radial-gradient(ellipse ${size} at ${whole(x)}% ${whole(y)}%, ${fade.join(", ")})`;
}

/**
 * Spotlights: a soft light at each colour's place, over a ground of the colours, darker, that runs between the
 * dots as Bars do, so even with no light the colours cover the banner and follow the dots.
 */
function spotlights(colours: BannerColour[], a: Point, b: Point): string {
  const ground = colours.map((c) => ({
    ...c,
    colour: rgbToHex(hexToRgb(deepened(c.colour)).map((v) => v * SPOT.groundShare)),
    strength: 0,
  }));
  return [...colours.map(light), bars(ground, a, b)].join(", ");
}

/** A colour's flat band: wider with its strength, never more than a share of the gap to either neighbour. */
function band(p: Placed, before: Placed | undefined, after: Placed | undefined): string[] {
  const gap = Math.min(before ? p.t - before.t : Infinity, after ? after.t - p.t : Infinity);
  const half = Math.min((BAND.halfWidth * p.strength) / PERCENT, BAND.gapShare * gap);
  return [`${p.colour} ${tenth(p.t - half)}%`, `${p.colour} ${tenth(p.t + half)}%`];
}

/**
 * Bars: one gradient from the first colour's dot to the last's, on a 3 : 1 banner; a middle colour sits where its
 * dot falls along the line.
 */
function bars(colours: BannerColour[], a: Point, b: Point): string {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const length = Math.hypot(vx, vy) || 1;
  const angle = Math.atan2(vx, -vy);
  // CSS's gradient line for this angle runs corner to corner through the middle: its length, then where a point falls.
  const line = Math.abs(BANNER_ASPECT * Math.sin(angle)) + Math.abs(Math.cos(angle));
  const along = (p: Point) =>
    (((p.x - BANNER_ASPECT * HALF) * vx + (p.y - HALF) * vy) / length / line + HALF) * PERCENT;
  const placed = colours
    .map((c) => ({ colour: deepened(c.colour), strength: c.strength, t: along(onBanner(c)) }))
    .sort((p, q) => p.t - q.t);
  const stops = placed.flatMap((p, i) => band(p, placed[i - 1], placed[i + 1]));
  return `linear-gradient(${tenth((angle * HALF_TURN) / Math.PI)}deg in oklab, ${stops.join(", ")})`;
}

/** A dot's place on a 3 : 1 banner, the height as 1. */
const onBanner = ({ x, y }: BannerColour): Point => ({ x: (x / PERCENT) * BANNER_ASPECT, y: y / PERCENT });

/** A banner's colours as a CSS background: one plain colour, Spotlights, or Bars. */
export function bannerPaint(look: BannerColours): string {
  const [first] = look.colours;
  const last = look.colours.at(-1);
  if (!first || !last) return "none";
  if (first === last) return deepened(first.colour);
  const [a, b] = [onBanner(first), onBanner(last)];
  return look.type === "bars" ? bars(look.colours, a, b) : spotlights(look.colours, a, b);
}
