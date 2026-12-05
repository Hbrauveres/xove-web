import type { ReactNode } from "react";
import type { BannerColour, BannerType } from "@services/xove-api-service";
import type { PartLocks } from "@shared/types/banner-palette.types";

/** A place on the cover, in percent across and down. */
export type Place = { x: number; y: number };

/** What the dots move: the type, how many colours are in use, the three colours and their locks. */
export type CoverDots = { type: BannerType; count: number; colours: BannerColour[]; locks: PartLocks[] };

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
