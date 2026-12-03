import type { Account } from "@services/xove-api-service";

export interface ProfileAccountListProps {
  accounts: Account[];
  onChange: (accounts: Account[]) => void;
}
