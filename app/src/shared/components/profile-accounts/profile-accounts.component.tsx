import { Tooltip } from "@shared/components/tooltip";
import { useCopy } from "@shared/hooks/use-copy.hook";
import { BrandTile } from "@shared/components/brand-tile";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import styles from "./profile-accounts.component.module.css";
import type { ProfileAccountsProps } from "./types/profile-accounts.types";
import { accountAction, accountCopied, accountRowAction, accountTip, moreLabel } from "./utils/account-label.util";

/**
 * "Find me on": a tile per account, in its owner's order. A link opens in a new tab and passes
 * nothing back; without one, a press copies the name. On a page, a row each: the tile, the name there
 * and the network. Past the limit, "+N" opens the full profile.
 */
export function ProfileAccounts({ accounts, owner, limit, onMore, layout = "tiles" }: ProfileAccountsProps) {
  const copy = useCopy();
  const shown = limit === undefined ? accounts : accounts.slice(0, limit);
  const more = accounts.length - shown.length;
  return (
    <ul className={styles[layout]} aria-label="Find me on">
      {shown.map((account) => {
        const face =
          layout === "rows" ? (
            <>
              <BrandTile network={account.network} size="md" />
              <span className={styles.handle}>{account.handle}</span>{" "}
              <span className={styles.network}>{BRAND_ICONS[account.network].title}</span>
            </>
          ) : (
            <BrandTile network={account.network} size="sm" />
          );
        const action = layout === "rows" ? accountRowAction(owner, account) : accountAction(owner, account);
        return (
          <li key={account.network}>
            <Tooltip text={accountTip(account)} hidden={layout === "rows"}>
              {account.url ? (
                <a
                  className={styles.tile}
                  href={account.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={action}
                >
                  {face}
                </a>
              ) : (
                <button
                  type="button"
                  className={styles.tile}
                  aria-label={action}
                  onClick={() => void copy(account.handle, accountCopied(owner, account))}
                >
                  {face}
                </button>
              )}
            </Tooltip>
          </li>
        );
      })}
      {more > 0 && onMore && (
        <li>
          <Tooltip text={moreLabel(owner, more)}>
            <button type="button" className={styles.more} aria-label={moreLabel(owner, more)} onClick={onMore}>
              +{more}
            </button>
          </Tooltip>
        </li>
      )}
    </ul>
  );
}
