/** The ready colours, a row of eight: Xovê's red, then round the wheel, each named for screen readers. */
export const READY_COLOURS = [
  { colour: "#ef4b4b", name: "Red" },
  { colour: "#e0744a", name: "Orange" },
  { colour: "#e8b93a", name: "Yellow" },
  { colour: "#3fc46a", name: "Green" },
  { colour: "#2fc1c9", name: "Teal" },
  { colour: "#3f7be0", name: "Blue" },
  { colour: "#7b3fd6", name: "Purple" },
  { colour: "#d63f9a", name: "Pink" },
] as const;

/** What the picker says to screen readers. */
export const PICKER_COPY = {
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  code: "Colour code",
  ready: "Ready colours",
} as const;

/** The picker's size in px (`--colour-picker-width`), its gap to its button and to the window's edge. */
export const PICKER = { width: 248, height: 300, gap: 10, margin: 8 } as const;

/** Hue in degrees: a whole turn, and the highest before it wraps. */
export const HUE = { turn: 360, highest: 359.9 } as const;

/** A colour's code is at most this long, `#` included; and what one looks like, typed with or without its `#`. */
export const HEX_LENGTH = 7;
export const HEX_CODE = /^#?([0-9a-f]{6})$/i;

/** Between `#rrggbb` and hue, saturation and brightness: the wheel in sixths, where each channel starts. */
export const HSV = {
  channel: 255,
  sixth: 60,
  sectors: 6,
  greenStart: 2,
  blueStart: 4,
  redAt: 5,
  greenAt: 3,
  blueAt: 1,
  rise: 4,
} as const;

/** A share from 0 to 1 is this many percent at 1. */
export const HUNDRED = 100;

/** The square's two sliders, the keyboard's way into it: saturation across, brightness up. */
export const SQUARE_SLIDERS = [
  { part: "s", name: PICKER_COPY.saturation },
  { part: "v", name: PICKER_COPY.brightness },
] as const;
