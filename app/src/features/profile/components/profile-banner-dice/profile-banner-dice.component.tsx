import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { Tooltip } from "@shared/components/tooltip";
import { DICE_COPY } from "./constants/profile-banner-dice.constants";
import type { ProfileBannerDiceProps } from "./types/profile-banner-dice.types";
import { allKept } from "./utils/all-kept.util";

/**
 * The banner's dice, at the left of its editor's bottom row on Colours (workspace spec 0296): new colours, keeping
 * how many and what's locked. With everything locked, greyed, saying why.
 */
export function ProfileBannerDice({ palette, onRoll }: ProfileBannerDiceProps) {
  const kept = allKept(palette);
  return (
    <Tooltip text={kept ? DICE_COPY.allKept : DICE_COPY.rollTip}>
      <IconButton variant="tile" aria-label={DICE_COPY.roll} unavailable={kept} onClick={kept ? undefined : onRoll}>
        <Icon name="dice" />
      </IconButton>
    </Tooltip>
  );
}
