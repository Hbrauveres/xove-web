/** What a colour's row says to screen readers: its colour, its strength and their locks. */
export const ROW_COPY = {
  colour: (n: number) => `Colour ${n}`,
  strength: (n: number) => `Colour ${n}'s strength`,
  keepColour: (n: number) => `Keep colour ${n}`,
  keepStrength: (n: number) => `Keep colour ${n}'s strength`,
} as const;
