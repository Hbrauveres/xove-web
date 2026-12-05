import type { BannerColours } from "@services/xove-api-service";
import { COLOURS } from "@shared/constants/banner-palette.constants";
import { GENERATED } from "../constants/generated-colours.constants";
import { rollPalette } from "@shared/utils/banner-palette.util";
import { seededRandom } from "./seeded-random.util";

/**
 * The banner of someone who never chose one: the dice's own palette (Spotlights, 2 or 3 colours), rolled with
 * numbers seeded by their code and starting at their own hue. The same on every visit, different for everyone,
 * and what the editor opens on. Nothing is stored.
 */
export function generatedColours(code: string, hue: number): BannerColours {
  const random = seededRandom(code);
  const count = random() < GENERATED.oddsThree ? COLOURS : GENERATED.fewest;
  const open = { colour: false, strength: false, place: false };
  const colours = rollPalette(
    { type: "spots", count, colours: GENERATED.blank, locks: [open, open, open] },
    random,
    hue,
  ).slice(0, count);
  return { type: "spots", colours };
}
