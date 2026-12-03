import type { Network } from "@services/xove-api-service";

export interface ProfileNetworkPickerProps {
  picked: Network | null;
  /** Already in the list: greyed, one account each. */
  taken: Network[];
  onPick: (network: Network) => void;
}
