export interface AdminRemoveConfirmProps {
  /** This removal is being asked about: "Remove" and Cancel show. */
  asking: boolean;
  /** Another action is running: the confirming button waits. */
  busy: boolean;
  /** Asks about this removal, or (`false`) takes the question back. */
  onAsk: (asking: boolean) => void;
  /** Removes them; the admin store closes the question once it's done. */
  onRemove: () => void;
}
