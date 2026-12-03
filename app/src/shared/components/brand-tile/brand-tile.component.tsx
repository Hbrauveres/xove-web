import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import type { BrandIcon } from "@shared/types/brand-icon.types";
import styles from "./brand-tile.component.module.css";
import type { BrandTileProps } from "./types/brand-tile.types";

/**
 * A network's mark on a small tile tinted with its brand colour: the only place brand colours
 * appear. Decoration: what holds it says the network's name.
 */
export function BrandTile({ network, size }: BrandTileProps) {
  const { path, evenOdd }: BrandIcon = BRAND_ICONS[network];
  return (
    <span className={`${styles.tile} ${styles[size]}`} data-network={network}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} fill="currentColor" fillRule={evenOdd ? "evenodd" : undefined} />
      </svg>
    </span>
  );
}
