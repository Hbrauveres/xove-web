import type { BannerType } from "@services/xove-api-service";
import type { PaletteRoll } from "@shared/types/banner-palette.types";
import type { LockPart } from "../../../types/banner-draft.types";

export interface ProfileBannerColoursProps {
  /** The type, how many colours are in use, the three colours and their locks. */
  palette: PaletteRoll;
  onType: (type: BannerType) => void;
  onCount: (count: number) => void;
  /** The dice: a new palette, keeping the count, the type and what's locked. */
  onRoll: () => void;
  onColour: (index: number, colour: string) => void;
  onStrength: (index: number, strength: number) => void;
  onLock: (index: number, part: LockPart) => void;
}
