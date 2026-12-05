import type { BannerColour, BannerType } from "@services/xove-api-service";

/** What the dice keep of one colour: its colour, its strength, its place. */
export type PartLocks = { colour: boolean; strength: boolean; place: boolean };

/** What the dice roll from: the type and how many colours show, the three colours, and their locks. */
export type PaletteRoll = { type: BannerType; count: number; colours: BannerColour[]; locks: PartLocks[] };

/** One harmony's colours: each a turn round the wheel from the start, a share of the strength, a lightness of its own. */
export type HarmonyStep = { turn: number; chroma?: number; light?: number };
