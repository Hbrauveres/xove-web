import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { Segmented } from "@shared/components/segmented";
import { Tooltip } from "@shared/components/tooltip";
import { ProfileColourRow } from "../profile-colour-row";
import styles from "./profile-banner-colours.component.module.css";
import { COLOURS_COPY, COUNTS, TYPES } from "./constants/profile-banner-colours.constants";
import type { ProfileBannerColoursProps } from "./types/profile-banner-colours.types";
import { allKept } from "./utils/all-kept.util";

/**
 * The banner editor's Colours tab: the Type (Spotlights or Bars), the Palette (1, 2 or 3 colours) with the dice
 * beside it, and the three colours' rows. Nothing is hidden: rows past the Palette's count are greyed, and with one
 * colour the Type is greyed too. With everything locked, the dice are greyed and say why.
 */
export function ProfileBannerColours(props: ProfileBannerColoursProps) {
  const { palette, onType, onCount, onRoll, onColour, onStrength, onLock } = props;
  const kept = allKept(palette);
  return (
    <div className={styles.colours}>
      <div className={styles.setting}>
        <span className={styles.label}>{COLOURS_COPY.type}</span>
        <Segmented
          label={COLOURS_COPY.type}
          options={TYPES}
          value={palette.type}
          disabled={palette.count === 1}
          onChange={onType}
        />
      </div>
      <div className={styles.setting}>
        <span className={styles.label}>{COLOURS_COPY.palette}</span>
        <Segmented
          label={COLOURS_COPY.palette}
          options={COUNTS}
          value={String(palette.count)}
          onChange={(n) => onCount(Number(n))}
        />
        <Tooltip text={kept ? COLOURS_COPY.allKept : COLOURS_COPY.rollTip}>
          <IconButton
            variant="tile"
            aria-label={COLOURS_COPY.roll}
            unavailable={kept}
            onClick={kept ? undefined : onRoll}
          >
            <Icon name="dice" />
          </IconButton>
        </Tooltip>
      </div>
      {palette.colours.map((colour, i) => (
        <ProfileColourRow
          key={i}
          index={i}
          colour={colour}
          locks={palette.locks[i] ?? { colour: false, strength: false, place: false }}
          unused={i >= palette.count}
          plain={palette.count === 1}
          onColour={(hex) => onColour(i, hex)}
          onStrength={(n) => onStrength(i, n)}
          onLock={(part) => onLock(i, part)}
        />
      ))}
      <p className={styles.hint} data-quiet={palette.count === 1 || undefined}>
        {COLOURS_COPY.hint}
      </p>
    </div>
  );
}
