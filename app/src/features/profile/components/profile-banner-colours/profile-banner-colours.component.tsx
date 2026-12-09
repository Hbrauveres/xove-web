import { useRef } from "react";
import { Segmented } from "@shared/components/segmented";
import { ProfileColourRow } from "../profile-colour-row";
import styles from "./profile-banner-colours.component.module.css";
import { COLOURS_COPY, COUNTS } from "./constants/profile-banner-colours.constants";
import { useHeightGlide } from "./hooks/use-height-glide.hook";
import type { ProfileBannerColoursProps } from "./types/profile-banner-colours.types";

/**
 * The banner editor's Colours tab: the Palette (1, 2 or 3 colours), and a row for each colour in use, nothing else
 * (workspace spec 0296): the tab grows and shrinks smoothly with the count. The dice sit in the card's bottom row.
 */
export function ProfileBannerColours(props: ProfileBannerColoursProps) {
  const { palette, onCount, onColour, onStrength, onLock } = props;
  const holder = useRef<HTMLDivElement>(null);
  useHeightGlide(holder, palette.count);
  return (
    <div className={styles.colours} ref={holder}>
      <div className={styles.setting}>
        <span className={styles.label}>{COLOURS_COPY.palette}</span>
        <Segmented
          label={COLOURS_COPY.palette}
          options={COUNTS}
          value={String(palette.count)}
          onChange={(n) => onCount(Number(n))}
        />
      </div>
      {palette.colours.slice(0, palette.count).map((colour, i) => (
        <ProfileColourRow
          key={i}
          index={i}
          colour={colour}
          locks={palette.locks[i] ?? { colour: false, strength: false, place: false }}
          onColour={(hex) => onColour(i, hex)}
          onStrength={(n) => onStrength(i, n)}
          onLock={(part) => onLock(i, part)}
        />
      ))}
      <p className={styles.hint}>{COLOURS_COPY.hint}</p>
    </div>
  );
}
