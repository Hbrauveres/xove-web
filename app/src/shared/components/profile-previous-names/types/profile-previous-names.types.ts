export interface ProfilePreviousNamesProps {
  /** Newest first. */
  previousNames: string[];
  /** Only for admins: the names their owner hid, shown marked. */
  hiddenNames: string[];
  /** On my own: each name has an ×, and there's "Remove all". */
  onRemove?: ((name: string) => void) | undefined;
  onRemoveAll?: (() => void) | undefined;
}
