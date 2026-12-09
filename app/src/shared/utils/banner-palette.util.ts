import type { BannerColour } from "@services/xove-api-service";
import {
  COIN,
  COLOURS,
  HARMONY,
  HARMONY_WEIGHTS,
  MUDDY,
  SPOT_PLACES,
  STRENGTH,
  TONE,
} from "../constants/banner-palette.constants";
import { TURN } from "../constants/colour-space.constants";
import { PERCENT } from "../constants/math.constants";
import { BANNER_ASPECT } from "../constants/banner-paint.constants";
import type { HarmonyName, HarmonyStep, PaletteRoll, Random, Range } from "../types/banner-palette.types";
import { underFace } from "./under-face.util";
import { hexToOklch, oklchToHex } from "./colour-space.util";

type Place = { x: number; y: number };
const between = (random: Random, { from, to }: Range) => from + random() * (to - from);
const clamp = (n: number, { from, to }: Range) => Math.min(to, Math.max(from, n));
const muddy = (hue: number) => hue > MUDDY.from && hue < MUDDY.to;
const wheel = (hue: number) => ((hue % TURN) + TURN) % TURN;
const sign = (random: Random) => (random() < COIN ? 1 : -1);
const three = <T>(f: (i: number) => T) => Array.from({ length: COLOURS }, (_, i) => f(i));

/** One of the four harmonies, picked by its weight. */
function pickHarmony(random: Random): HarmonyName {
  let pick = random() * HARMONY_WEIGHTS.reduce((sum, h) => sum + h.weight, 0);
  return HARMONY_WEIGHTS.find((h) => (pick -= h.weight) < 0)?.name ?? "neighbours";
}

/** A harmony's steps: how far round the wheel each colour turns from the first. */
function harmony(random: Random): HarmonyStep[] {
  const name = pickHarmony(random);
  if (name === "neighbours") {
    const step = between(random, HARMONY.neighbourStep);
    return three((i) => ({ turn: i * step }));
  }
  if (name === "oneHue") return HARMONY.oneHue.map((s) => ({ turn: between(random, s.turn), light: s.light }));
  const span = between(random, name === "bridge" ? HARMONY.bridgeSpan : HARMONY.oppositeSpan);
  const chroma = name === "softOpposite" ? HARMONY.oppositeMiddleChroma : 1;
  return [{ turn: 0 }, { turn: span * COIN, chroma }, { turn: span }];
}

/** A colour in OKLCH, its hue leaning warm when lighter; yellows, limes and browns lifted to light. */
function toned(light: number, chroma: number, hue: number): string {
  let L = clamp(light, TONE.light);
  const H = hue + (L - TONE.lightCentre) * TONE.warmth;
  if (muddy(wheel(H))) L = Math.max(L, MUDDY.lightAtLeast);
  return oklchToHex(L, chroma, H);
}

/** A starting hue that isn't a murky one. */
function startingHue(random: Random): number {
  let hue = random() * TURN;
  while (muddy(hue)) hue = random() * TURN;
  return hue;
}

/** The colours: a harmony from a start hue, or built round the first kept colour so they match it. */
function coloursOf(roll: PaletteRoll, random: Random, startHue?: number): string[] {
  const start = startHue ?? startingHue(random);
  const way = sign(random);
  const steps = harmony(random);
  const chroma = between(random, TONE.chroma);
  const step = between(random, TONE.lightStep) * sign(random);
  const lightStart = between(random, TONE.lightStart);
  const kept = roll.locks.findIndex((lock, i) => i < roll.count && lock.colour);
  const keptColour = roll.colours[kept]?.colour;
  if (!keptColour)
    return steps.map((s, i) =>
      toned(lightStart + (s.light ?? step * i), chroma * (s.chroma ?? 1), start + way * s.turn),
    );
  const [keptLight, keptChroma, keptHue] = hexToOklch(keptColour);
  const base = keptHue - way * (steps[kept]?.turn ?? 0) - (keptLight - TONE.lightCentre) * TONE.warmth;
  const leadChroma = Math.max(TONE.keptChromaFloor, keptChroma);
  return steps.map((s, i) => {
    const own = roll.colours[i]?.colour;
    if (own && roll.locks[i]?.colour) return own;
    return toned(keptLight + step * (i - kept), leadChroma * (s.chroma ?? 1), base + way * s.turn);
  });
}

const gap = (a: Place, b: Place) => Math.hypot(((a.x - b.x) / PERCENT) * BANNER_ASPECT, (a.y - b.y) / PERCENT);

/**
 * One free place: anywhere, apart from the places already taken, not under the picture. When no try finds one, the
 * last try, lifted above the picture if it's under it: never hidden, only closer than the gap.
 */
function freePlace(random: Random, taken: Place[]): Place {
  let place = { x: between(random, SPOT_PLACES.across), y: between(random, SPOT_PLACES.down) };
  for (let t = 1; t < SPOT_PLACES.tries; t++) {
    if (!underFace(place) && taken.every((other) => gap(place, other) >= SPOT_PLACES.apart)) return place;
    place = { x: between(random, SPOT_PLACES.across), y: between(random, SPOT_PLACES.down) };
  }
  return underFace(place) ? { ...place, y: SPOT_PLACES.face.below } : place;
}

/** The dice's places: the kept ones stay; every other lands anywhere, a little apart from the rest. */
function spotPlaces(roll: PaletteRoll, random: Random): Place[] {
  const kept = (i: number) => !!roll.locks[i]?.place;
  const taken = roll.colours.filter((_, i) => kept(i)).map(({ x, y }) => ({ x, y }));
  return roll.colours.map((was, i) => {
    if (kept(i)) return { x: was.x, y: was.y };
    const place = freePlace(random, taken);
    taken.push(place);
    return place;
  });
}

/**
 * A roll of the dice: new colours, strengths and places that follow the usual colour-theory rules, keeping the
 * count and every locked part. Given its random numbers, so a roll can be replayed; a start hue (a
 * person's own) makes the banner generated from their code.
 */
export function rollPalette(roll: PaletteRoll, random: Random, startHue?: number): BannerColour[] {
  const colours = coloursOf(roll, random, startHue);
  const places = spotPlaces(roll, random);
  return roll.colours.map((was, i) => {
    const strength = Math.round(between(random, STRENGTH));
    return {
      colour: colours[i] ?? was.colour,
      strength: roll.locks[i]?.strength ? was.strength : strength,
      ...(roll.locks[i]?.place ? { x: was.x, y: was.y } : (places[i] ?? was)),
    };
  });
}
