import { BrandTile } from "@shared/components/brand-tile";
import { Icon } from "@shared/components/icon";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import styles from "./profile-account-row.component.module.css";
import type { ProfileAccountRowProps } from "./types/profile-account-row.types";

/**
 * One of my accounts on my page: the tile, the name there and the link, then change and remove when
 * it's pointed at or holds the focus. While ordering, the whole row is one button that moves it (dragged,
 * or the arrow keys), its grip at the end, the acts hidden.
 */
export function ProfileAccountRow({
  account,
  place,
  of,
  pastPopup,
  grip,
  shift,
  onChange,
  onRemove,
}: ProfileAccountRowProps) {
  const title = BRAND_ICONS[account.network].title;
  const body = (
    <>
      <BrandTile network={account.network} size="md" />
      <span className={styles.text}>
        <span className={styles.handle}>{account.handle}</span>
        <span className={styles.link}>{account.url ?? "no link"}</span>
      </span>
    </>
  );
  return (
    <li
      className={styles.row}
      data-past-popup={pastPopup || undefined}
      data-held={shift.held || undefined}
      data-settling={shift.settling || undefined}
      data-snap={shift.snap || undefined}
      style={shift.y ? { translate: `0 ${shift.y}px` } : undefined}
    >
      {grip ? (
        <button
          type="button"
          className={styles.move}
          aria-label={`Move ${title}, ${place} of ${of}`}
          onPointerDown={grip.onPointerDown}
          onPointerMove={grip.onPointerMove}
          onPointerUp={grip.onPointerUp}
          onPointerCancel={grip.onPointerUp}
          onKeyDown={grip.onKeyDown}
        >
          {body}
          <span className={styles.grip}>
            <Icon name="grip" size={16} />
          </span>
        </button>
      ) : (
        <>
          {body}
          <button type="button" className={styles.act} aria-label={`Change ${title}`} onClick={onChange}>
            <Icon name="pencil" size={16} />
          </button>
          <button type="button" className={styles.act} aria-label={`Remove ${title}`} onClick={onRemove}>
            <Icon name="close-fine" size={16} />
          </button>
        </>
      )}
    </li>
  );
}
