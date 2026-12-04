import type { Account, Network } from "@services/xove-api-service";

export interface ProfileAccountDialogProps {
  /** An account being changed (its network fixed), or none: a new one. */
  account: Account | null;
  /** Networks already in the list: greyed, one account each. */
  taken: Network[];
  onClose: () => void;
  onDone: (account: Account) => void;
}
