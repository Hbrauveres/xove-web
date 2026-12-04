import type { Account } from "@services/xove-api-service";

export interface ProfileAccountsProps {
  accounts: Account[];
  /** Whose: "Marina", or "your" for my own. */
  owner: string;
  /** Shows this many, then "+N", which opens the full profile; all when not set. */
  limit?: number | undefined;
  /** Opens the owner's full profile, where the rest are. */
  onMore?: (() => void) | undefined;
  /** tiles: a row of small tiles (the popup); rows: a tile, the name and the network, one a line (a page). */
  layout?: "tiles" | "rows" | undefined;
}
