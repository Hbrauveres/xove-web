import type { Account } from "@services/xove-api-service";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";

/** Whose name on which network: "Marina's Discord", "your Discord". */
const whose = (owner: string, account: Account) =>
  `${owner === "your" ? "your" : `${owner}'s`} ${BRAND_ICONS[account.network].title}`;

/** What a tile says when pointed at: the network and the name there. */
export const accountTip = (account: Account) => `${BRAND_ICONS[account.network].title}: ${account.handle}`;

/** A tile's name for a screen reader: what pressing it does. */
export const accountAction = (owner: string, account: Account) =>
  account.url
    ? `Open ${whose(owner, account)}, ${account.handle}, in a new tab`
    : `Copy ${whose(owner, account)} name, ${account.handle}`;

/** The toast after copying a name. */
export const accountCopied = (owner: string, account: Account) =>
  `Copied ${whose(owner, account)} name ${account.handle}`;

/** "+2", and what it says: "2 more on Marina's page". */
export const moreLabel = (owner: string, more: number) =>
  `${more} more on ${owner === "your" ? "your" : `${owner}'s`} page`;
