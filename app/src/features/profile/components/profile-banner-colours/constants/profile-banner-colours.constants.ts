/** The Colours tab's words. */
export const COLOURS_COPY = {
  palette: "Palette",
  hint: "Drag a colour to move it.",
} as const;

/** How long the tab's height glides when the count changes, as its CSS says (--duration-240). */
export const HEIGHT_GLIDE_MS = 240;

/** How many colours: one, two or three. */
export const COUNTS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
] as const;
