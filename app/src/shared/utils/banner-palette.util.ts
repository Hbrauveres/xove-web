import { PERCENT } from "@shared/constants/math.constants";
import type { BannerColour } from "@services/xove-api-service";
import {
  BAR_PLACES,
  COIN,
  COLOURS,
  HARMONY,
  HARMONY_WEIGHTS,
  MIDDLE,
  MUDDY,
  SPOT_PLACES,
  STRENGTH,
  TONE,
} from "../constants/banner-palette.constants";
import { HALF_TURN, TURN } from "../constants/colour-space.constants";
import type { HarmonyName, HarmonyStep, PaletteRoll, Random, Range } from "../types/banner-palette.types";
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

/** Spotlights' places: spread across the banner, a little apart. */
const spotPlaces = (random: Random): Place[] =>
  three((i) => ({
    x: SPOT_PLACES.across + i * SPOT_PLACES.apart + random() * SPOT_PLACES.spread,
    y: between(random, SPOT_PLACES.down),
  }));

/** Bars' places: one end well out from the middle, the other mirrored, the middle on the line (or near an end). */
function barPlaces(roll: PaletteRoll, random: Random): Place[] {
  const angle = (random() * TURN * Math.PI) / HALF_TURN;
  const reach = between(random, BAR_PLACES.reach);
  const x = MIDDLE + reach * BAR_PLACES.across * Math.cos(angle);
  const y = MIDDLE + reach * BAR_PLACES.down * Math.sin(angle);
  const a = { x, y };
  const accent = random() < BAR_PLACES.accentOdds;
  const near = between(random, BAR_PLACES.accentNear);
  const along = accent ? (random() < COIN ? near : 1 - near) : between(random, BAR_PLACES.middle);
  const b = { x: PERCENT - x, y: PERCENT - y };
  const middle = { x: a.x + (b.x - a.x) * along, y: a.y + (b.y - a.y) * along };
  const last = Math.max(1, roll.count - 1);
  return three((i) => (i === 0 ? a : i === last ? b : middle));
}

/** Whether a colour keeps its place: its own lock, or in Bars either end's, since the two ends mirror each other. */
function placeKept({ type, count, locks }: PaletteRoll, i: number): boolean {
  const last = count - 1;
  if (locks[i]?.place) return true;
  const isEnd = i === 0 || i === last;
  return type === "bars" && last > 0 && isEnd && !!(locks[0]?.place || locks[last]?.place);
}

/**
 * A roll of the dice: new colours, strengths and places that follow the usual colour-theory rules, keeping the
 * count, the type and every locked part. Given its random numbers, so a roll can be replayed; a start hue (a
 * person's own) makes the banner generated from their code.
 */
export function rollPalette(roll: PaletteRoll, random: Random, startHue?: number): BannerColour[] {
  const colours = coloursOf(roll, random, startHue);
  const places = roll.type === "bars" ? barPlaces(roll, random) : spotPlaces(random);
  return roll.colours.map((was, i) => {
    const strength = Math.round(between(random, STRENGTH));
    return {
      colour: colours[i] ?? was.colour,
      strength: roll.locks[i]?.strength ? was.strength : strength,
      ...(placeKept(roll, i) ? { x: was.x, y: was.y } : (places[i] ?? was)),
    };
  });
}
