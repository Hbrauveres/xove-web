import type { BannerColour } from "@services/xove-api-service";

/** The dice's numbers, from 0 up to 1: the browser's own, or a fixed series. */
export type Random = () => number;

/** What the dice keep of one colour: its colour, its strength, its place. */
export type PartLocks = { colour: boolean; strength: boolean; place: boolean };

/** What the dice roll from: how many colours show, the three colours, and their locks. */
export type PaletteRoll = { count: number; colours: BannerColour[]; locks: PartLocks[] };

/** One harmony's colours: each a turn round the wheel from the start, a share of the strength, a lightness. */
export type HarmonyStep = { turn: number; chroma?: number; light?: number };

/** A range the dice pick from. */
export type Range = { readonly from: number; readonly to: number };

/** The harmonies the dice pick from. */
export type HarmonyName = "neighbours" | "bridge" | "softOpposite" | "oneHue";
