import type { RefObject } from "react";

/** A colour as the picker holds it: hue in degrees (0–360), saturation and brightness from 0 to 1. */
export type Hsv = { h: number; s: number; v: number };

/** A point on a picker's area, from 0 to 1 across and down. */
export type AreaPoint = { x: number; y: number };

/** Where the picker floats, in px from the window's top left. */
export type PickerPlace = { left: number; top: number };

export interface ColourPickerProps {
  /** Open under its button. */
  open: boolean;
  /** The button it opens from: it floats under it (or over it, near the window's foot), and Esc returns here. */
  anchor: RefObject<HTMLElement | null>;
  /** The colour now, `#rrggbb`. */
  colour: string;
  /** Names it for screen readers ("Colour 1"). */
  label: string;
  onChange: (colour: string) => void;
  onClose: () => void;
}
