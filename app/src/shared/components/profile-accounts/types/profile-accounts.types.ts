import type { Account } from "@services/xove-api-service";

export interface ProfileAccountsProps {
  accounts: Account[];
  /** Whose: "Marina", or "your" for my own. */
  owner: string;
  /** Shows this many, then "+N" to the page; all when not set. */
  limit?: number | undefined;
  /** The owner's page, where the rest are. */
  page?: string | undefined;
}
