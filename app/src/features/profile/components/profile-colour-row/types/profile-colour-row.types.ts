import type { BannerColour } from "@services/xove-api-service";
import type { PartLocks } from "@shared/types/banner-palette.types";
import type { LockPart } from "../../../types/banner-draft.types";

export interface ProfileColourRowProps {
  /** Its place in the palette, from 0. */
  index: number;
  colour: BannerColour;
  locks: PartLocks;
  /** Past the Palette's count: greyed in place, nothing in it can be used. */
  unused: boolean;
  /** One colour in use: a plain banner, so the strength is greyed. */
  plain: boolean;
  onColour: (colour: string) => void;
  onStrength: (strength: number) => void;
  /** A lock pressed: its colour's or its strength's. */
  onLock: (part: LockPart) => void;
}
