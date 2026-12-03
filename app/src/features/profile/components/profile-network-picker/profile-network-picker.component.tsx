import { useId } from "react";
import { BrandTile } from "@shared/components/brand-tile";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import { NETWORKS } from "./constants/networks.constants";
import styles from "./profile-network-picker.component.module.css";
import type { ProfileNetworkPickerProps } from "./types/profile-network-picker.types";

/** The networks, four a row, each a tile and its name: the browser's own radio buttons, drawn as tiles. */
export function ProfileNetworkPicker({ picked, taken, onPick }: ProfileNetworkPickerProps) {
  const group = useId();
  return (
    <fieldset className={styles.networks}>
      <legend className={styles.legend}>Network</legend>
      {NETWORKS.map((n) => (
        <label key={n} className={styles.network}>
          <input
            type="radio"
            name={group}
            className={styles.radio}
            checked={n === picked}
            disabled={taken.includes(n)}
            onChange={() => onPick(n)}
          />
          <BrandTile network={n} size="md" />
          <span>{BRAND_ICONS[n].title}</span>
        </label>
      ))}
    </fieldset>
  );
}
