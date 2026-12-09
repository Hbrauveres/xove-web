import type { Account } from "@services/xove-api-service";

export interface ProfileAccountWindowsProps {
  /** Whose dialog is open: an account's, a new one's, or none. */
  open: Account | "new" | null;
  /** Which account asks before it goes, if any. */
  asking: Account | null;
  /** The networks already there, which a new one can't take. */
  taken: Account["network"][];
  onClose: () => void;
  onDone: (account: Account) => void;
  onRemove: (account: Account) => void;
  onKeep: () => void;
}
