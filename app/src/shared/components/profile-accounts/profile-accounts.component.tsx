import { BrandTile } from "@shared/components/brand-tile";
import { Tooltip } from "@shared/components/tooltip";
import { useCopy } from "@shared/hooks/use-copy.hook";
import styles from "./profile-accounts.component.module.css";
import type { ProfileAccountsProps } from "./types/profile-accounts.types";
import { accountAction, accountCopied, accountTip, moreLabel } from "./utils/account-label.util";

/**
 * "Find me on": a tile per account, in its owner's order. A link opens in a new tab and passes
 * nothing back; without one, a press copies the name. Past the limit, "+N" goes to the page.
 */
export function ProfileAccounts({ accounts, owner, limit, page }: ProfileAccountsProps) {
  const copy = useCopy();
  const shown = limit === undefined ? accounts : accounts.slice(0, limit);
  const more = accounts.length - shown.length;
  return (
    <ul className={styles.tiles} aria-label="Find me on">
      {shown.map((account) => (
        <li key={account.network}>
          <Tooltip text={accountTip(account)}>
            {account.url ? (
              <a
                className={styles.tile}
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={accountAction(owner, account)}
              >
                <BrandTile network={account.network} size="sm" />
              </a>
            ) : (
              <button
                type="button"
                className={styles.tile}
                aria-label={accountAction(owner, account)}
                onClick={() => void copy(account.handle, accountCopied(owner, account))}
              >
                <BrandTile network={account.network} size="sm" />
              </button>
            )}
          </Tooltip>
        </li>
      ))}
      {more > 0 && page && (
        <li>
          <Tooltip text={moreLabel(owner, more)}>
            <a className={styles.more} href={page} target="_blank" rel="noopener" aria-label={moreLabel(owner, more)}>
              +{more}
            </a>
          </Tooltip>
        </li>
      )}
    </ul>
  );
}
