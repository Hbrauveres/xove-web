import type { BannerColour } from "@services/xove-api-service";
import type { PartLocks } from "@shared/types/banner-palette.types";

/** Which of a colour's parts a lock keeps, here in its row. */
export type RowPart = "colour" | "strength";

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
  onLock: (part: RowPart) => void;
}
