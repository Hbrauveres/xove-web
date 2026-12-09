import type { PaletteRoll } from "@shared/types/banner-palette.types";

export interface ProfileBannerDiceProps {
  /** The colours and their locks: everything kept leaves nothing to roll. */
  palette: PaletteRoll;
  /** A new palette, keeping the count and what's locked. */
  onRoll: () => void;
}
