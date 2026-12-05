import type { ReactNode } from "react";
import type { BannerColour } from "@services/xove-api-service";
import type { PaletteRoll } from "@shared/types/banner-palette.types";

/** The dot being dragged, and the pointer dragging it. */
export type PressedDot = { dot: number; pointer: number };

/** What the dots move: the type, how many colours are in use, the three colours and their locks. */
export type CoverDots = PaletteRoll;

export interface ProfileBannerCoverProps {
  /** The banner as it would show: a CSS background (the drawn colours). */
  paint: string;
  dots: CoverDots;
  /** A dot moved, by a drag or the arrow keys: the colours with their new places. */
  onMove: (colours: BannerColour[]) => void;
  /** A dot's place lock pressed: in Bars, an end's locks both ends. */
  onLockPlace: (index: number) => void;
  /** What sits on the cover besides the dots (the picture's buttons on Image). */
  children?: ReactNode;
  /** No dots: Image, or one colour. */
  plain?: boolean | undefined;
}
