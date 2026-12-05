import { BrandTile } from "@shared/components/brand-tile";
import { Icon } from "@shared/components/icon";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import styles from "./profile-account-row.component.module.css";
import type { ProfileAccountRowProps } from "./types/profile-account-row.types";

/**
 * One of my accounts on my page: its grip on the left, the tile, the name there and the link, then
 * change and remove; the grip and the acts show when the row is pointed at or holds the focus.
 */
export function ProfileAccountRow({ account, place, of, pastPopup, grip, onChange, onRemove }: ProfileAccountRowProps) {
  const title = BRAND_ICONS[account.network].title;
  return (
    <li className={styles.row} data-past-popup={pastPopup || undefined}>
      <button
        type="button"
        className={styles.grip}
        aria-label={`Move ${title}, ${place} of ${of}`}
        onPointerDown={grip.onPointerDown}
        onPointerMove={grip.onPointerMove}
        onPointerUp={grip.onPointerUp}
        onPointerCancel={grip.onPointerUp}
        onKeyDown={grip.onKeyDown}
      >
        <Icon name="grip" size={16} />
      </button>
      <BrandTile network={account.network} size="md" />
      <span className={styles.text}>
        <span className={styles.handle}>{account.handle}</span>
        <span className={styles.link}>{account.url ?? "no link"}</span>
      </span>
      <button type="button" className={styles.act} aria-label={`Change ${title}`} onClick={onChange}>
        <Icon name="pencil" size={16} />
      </button>
      <button type="button" className={styles.act} aria-label={`Remove ${title}`} onClick={onRemove}>
        <Icon name="close-fine" size={16} />
      </button>
    </li>
  );
}
