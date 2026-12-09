export interface ProfileAccountsOrderProps {
  /** Whether my accounts are being ordered: then it's Done. */
  ordering: boolean;
  onStart: () => void;
  onEnd: () => void;
}
