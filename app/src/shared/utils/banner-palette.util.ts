import type { BannerColour } from "@services/xove-api-service";
import {
  BAR_PLACES,
  HARMONY,
  HARMONY_WEIGHTS,
  MUDDY,
  SPOT_PLACES,
  STRENGTH,
  TONE,
} from "../constants/banner-palette.constants";
import type { HarmonyStep, PaletteRoll } from "../types/banner-palette.types";
import { hexToOklch, oklchToHex } from "./colour-space.util";

type Random = () => number;
type Place = { x: number; y: number };
const between = (random: Random, [from, to]: readonly [number, number]) => from + random() * (to - from);
const clamp = (n: number, [low, high]: readonly [number, number]) => Math.min(high, Math.max(low, n));
const muddy = (hue: number) => hue > MUDDY.from && hue < MUDDY.to;
const turnOf = (random: Random, turn: number | readonly [number, number]) =>
  typeof turn === "number" ? turn : between(random, turn);

/** One of the four harmonies, picked by its weight: how far round the wheel each colour turns from the first. */
function harmony(random: Random): HarmonyStep[] {
  const weights = Object.values(HARMONY_WEIGHTS);
  let pick = random() * weights.reduce((a, b) => a + b, 0);
  const index = weights.findIndex((w) => (pick -= w) < 0);
  if (index === 0) {
    const step = between(random, HARMONY.neighbourStep);
    return [{ turn: 0 }, { turn: step }, { turn: 2 * step }];
  }
  if (index === 1 || index === 2) {
    const span = between(random, index === 1 ? HARMONY.bridgeSpan : HARMONY.oppositeSpan);
    const chroma = index === 2 ? HARMONY.oppositeMiddleChroma : 1;
    return [{ turn: 0 }, { turn: span / 2, chroma }, { turn: span }];
  }
  return HARMONY.oneHueTurns.map((turn, i) => ({ turn: turnOf(random, turn), light: HARMONY.oneHueLight[i] ?? 0 }));
}

/** A colour in OKLCH, its hue leaning warm when lighter; yellows, limes and browns lifted to light. */
function toned(light: number, chroma: number, hue: number): string {
  let L = clamp(light, TONE.light);
  const H = hue + (L - TONE.lightCentre) * TONE.warmth;
  if (muddy(((H % 360) + 360) % 360)) L = Math.max(L, MUDDY.lightAtLeast);
  return oklchToHex(L, chroma, H);
}

/** The colours: a harmony from a start hue, or built round the first kept colour so they match it. */
function coloursOf(roll: PaletteRoll, random: Random, startHue?: number): string[] {
  let start = startHue ?? 0;
  while (startHue === undefined && (start = random() * 360) > MUDDY.from && start < MUDDY.to);
  const way = random() < 0.5 ? 1 : -1;
  const steps = harmony(random);
  const chroma = between(random, TONE.chroma);
  const step = between(random, TONE.lightStep) * (random() < 0.5 ? 1 : -1);
  const lightStart = between(random, TONE.lightStart);
  const kept = roll.locks.findIndex((lock, i) => i < roll.count && lock.colour);
  if (kept < 0)
    return steps.map((s, i) =>
      toned(lightStart + (s.light ?? step * i), chroma * (s.chroma ?? 1), start + way * s.turn),
    );
  const [keptLight, keptChroma, keptHue] = hexToOklch(roll.colours[kept]!.colour);
  const base = keptHue - way * steps[kept]!.turn - (keptLight - TONE.lightCentre) * TONE.warmth;
  const leadChroma = Math.max(TONE.keptChromaFloor, keptChroma);
  return steps.map((s, i) =>
    roll.locks[i]!.colour
      ? roll.colours[i]!.colour
      : toned(keptLight + step * (i - kept), leadChroma * (s.chroma ?? 1), base + way * s.turn),
  );
}

/** Spotlights' places: spread across the banner, a little apart. */
const spotPlaces = (random: Random): Place[] =>
  [0, 1, 2].map((i) => ({
    x: SPOT_PLACES.across + i * SPOT_PLACES.apart + random() * SPOT_PLACES.spread,
    y: between(random, SPOT_PLACES.down),
  }));

/** Bars' places: the first end well out from the middle, the last mirrored, the middle on the line (now and then near an end). */
function barPlaces(roll: PaletteRoll, random: Random): Place[] {
  const angle = random() * 2 * Math.PI;
  const reach = between(random, BAR_PLACES.reach);
  const a = { x: 50 + reach * BAR_PLACES.across * Math.cos(angle), y: 50 + reach * BAR_PLACES.down * Math.sin(angle) };
  const accent = random() < BAR_PLACES.accentOdds;
  const near = between(random, BAR_PLACES.accentNear);
  const along = accent ? (random() < 0.5 ? near : 1 - near) : between(random, BAR_PLACES.middle);
  const b = { x: 100 - a.x, y: 100 - a.y };
  const middle = { x: a.x + (b.x - a.x) * along, y: a.y + (b.y - a.y) * along };
  const last = Math.max(1, roll.count - 1);
  return [0, 1, 2].map((i) => (i === 0 ? a : i === last ? b : middle));
}

/** Whether a colour keeps its place: its own lock, or in Bars either end's, since the two ends mirror each other. */
const placeKept = (roll: PaletteRoll, i: number) => {
  const last = roll.count - 1;
  const end = (k: number) => k === 0 || k === last;
  return (
    roll.locks[i]!.place ||
    (roll.type === "bars" && last > 0 && end(i) && (roll.locks[0]!.place || roll.locks[last]!.place))
  );
};

/**
 * A roll of the dice (design decision 7): new colours, strengths and places that follow the usual colour-theory rules,
 * keeping the count, the type and every locked part. Given its random numbers, so a roll can be replayed; a start hue
 * (a person's own) makes the banner generated from their code.
 */
export function rollPalette(roll: PaletteRoll, random: Random, startHue?: number): BannerColour[] {
  const colours = coloursOf(roll, random, startHue);
  const places = roll.type === "bars" ? barPlaces(roll, random) : spotPlaces(random);
  return roll.colours.map((was, i) => {
    const strength = Math.round(between(random, STRENGTH));
    return {
      colour: colours[i]!,
      strength: roll.locks[i]!.strength ? was.strength : strength,
      ...(placeKept(roll, i) ? { x: was.x, y: was.y } : places[i]!),
    };
  });
}
