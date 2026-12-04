import type { Account } from "@services/xove-api-service";

export interface ProfileAccountListProps {
  accounts: Account[];
  /** Each done change, saved at once: a promise, when there is one, says when it's answered. */
  onChange: (accounts: Account[]) => void | Promise<void>;
}
