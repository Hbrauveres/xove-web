import type { RefObject } from "react";

export interface ProfilePreviousNamesProps {
  /** The control it hangs from (the arrow's place): the panel opens under it, over everything. */
  from: RefObject<HTMLElement | null>;
  /** Newest first. */
  previousNames: string[];
  /** Only for admins: the names their owner hid, shown marked. */
  hiddenNames: string[];
  /** On my own: each name has an ×, and there's "Remove all". */
  onRemove?: ((name: string) => void) | undefined;
  onRemoveAll?: (() => void) | undefined;
}
