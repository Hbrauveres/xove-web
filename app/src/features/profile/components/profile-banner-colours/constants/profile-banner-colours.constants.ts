import type { BannerType } from "@services/xove-api-service";

/** The Colours tab's words. */
export const COLOURS_COPY = {
  type: "Type",
  palette: "Palette",
  roll: "Random colours",
  rollTip: "Random colours, keeping how many",
  allKept: "Everything is kept. Unlock something to roll.",
  hint: "Drag a colour to move it.",
} as const;

/** The two types. */
export const TYPES: readonly { value: BannerType; label: string }[] = [
  { value: "spots", label: "Spotlights" },
  { value: "bars", label: "Bars" },
];

/** How many colours: one, two or three. */
export const COUNTS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
] as const;
