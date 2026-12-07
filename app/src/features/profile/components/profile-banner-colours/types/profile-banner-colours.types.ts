import type { PaletteRoll } from "@shared/types/banner-palette.types";
import type { LockPart } from "../../../types/banner-draft.types";

export interface ProfileBannerColoursProps {
  /** How many colours are in use, the three colours and their locks. */
  palette: PaletteRoll;
  onCount: (count: number) => void;
  /** The dice: a new palette, keeping the count and what's locked. */
  onRoll: () => void;
  onColour: (index: number, colour: string) => void;
  onStrength: (index: number, strength: number) => void;
  onLock: (index: number, part: LockPart) => void;
}
