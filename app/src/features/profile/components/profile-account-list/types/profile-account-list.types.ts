import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";

export interface ProfileAccountListProps {
  accounts: Account[];
  /** Each done change, saved at once on the list as the last save left it: a promise says when it's answered. */
  onChange: (change: AccountsChange) => void | Promise<void>;
}
