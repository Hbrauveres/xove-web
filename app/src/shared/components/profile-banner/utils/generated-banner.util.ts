import { BANNER, GLOW, GLOW_STOPS, HASH, LIGHTS, type Range, WHEEL } from "../constants/generated-banner.constants";

/** A number from 0 to 1, the same series for the same text every time (FNV-1a, then a mix). */
function seeded(text: string): () => number {
  let h: number = HASH.offset;
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), HASH.prime);
  return () => {
    h = Math.imul(h ^ (h >>> HASH.shiftA), HASH.mixA);
    h = Math.imul(h ^ (h >>> HASH.shiftB), HASH.mixB);
    return ((h ^= h >>> HASH.shiftC) >>> 0) / HASH.range;
  };
}

const wrap = (hue: number) => ((hue % WHEEL) + WHEEL) % WHEEL;
const whole = (n: number) => n.toFixed(0);

/** A light's place on the banner and its hue. */
type Light = { hue: number; x: number; y: number; w: number; h: number };

/** A large, soft wash of saturated light (never near white), eased out over a wide radius. */
const focus = ({ hue, x, y, w, h }: Light) => {
  const [inner, middle, outer] = GLOW_STOPS.map((stop) => `hsl(${whole(hue)} ${GLOW} ${stop}`);
  const shape = `ellipse ${whole(w)}% ${whole(h)}% at ${whole(x)}% ${whole(y)}%`;
  return `radial-gradient(${shape}, ${inner}), ${middle}, ${outer}, transparent 100%)`;
};

/**
 * The banner of someone without one: one smooth gradient of two or three colours that
 * starts at their own hue and turns round the colour wheel, with one or two soft light foci towards
 * the top. Picked from their code, so it's the same on every visit and different for everyone.
 * A CSS background; nothing is stored.
 */
export function generatedBanner(code: string, hue: number): string {
  const r = seeded(code);
  const pick = ({ from, to }: Range) => from + r() * (to - from);
  const turn = r() < BANNER.oddsClockwise ? 1 : -1;
  const three = r() < BANNER.oddsThree;
  const second = wrap(hue + turn * pick(BANNER.secondHue));
  const third = wrap(hue + turn * pick(BANNER.thirdHue));
  const [dark, middle, light] = BANNER.three;
  const stops = three
    ? [`hsl(${hue} ${dark})`, `hsl(${whole(second)} ${middle}) ${BANNER.threeMiddle}`, `hsl(${whole(third)} ${light})`]
    : [`hsl(${hue} ${BANNER.two[0]})`, `hsl(${whole(second)} ${BANNER.two[1]})`];
  const lightAt = (lightHue: number, at: (typeof LIGHTS)[keyof typeof LIGHTS]): Light => ({
    hue: lightHue,
    x: pick(at.x),
    y: pick(at.y),
    w: pick(at.w),
    h: pick(at.h),
  });
  const foci = [focus(lightAt(three ? third : second, LIGHTS.main))];
  if (r() < BANNER.oddsSecondLight) foci.push(focus(lightAt(hue, LIGHTS.second)));
  return [...foci, `linear-gradient(${whole(pick(BANNER.angle))}deg, ${stops.join(", ")})`].join(", ");
}
