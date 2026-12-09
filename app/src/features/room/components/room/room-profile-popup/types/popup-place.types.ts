import type { PopupSide } from "../../../../types/profile-popup.types";

/** A box on the screen, in px. */
type Box = { left: number; top: number; right: number; bottom: number };

export interface PopupPlaceInput {
  /** What opened it. */
  anchor: Box;
  side: PopupSide;
  width: number;
  height: number;
  window: { width: number; height: number };
  /** The room's scale (ADR-0132): the gaps grow with it. 1 by default. */
  scale?: number | undefined;
}

/** Where the popup's top-left corner goes, in px. */
export type PopupPlace = { left: number; top: number };
