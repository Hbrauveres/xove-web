import type { ReactNode } from "react";

export interface ProfilePieceProps {
  /** What it is, said by its pencil and its buttons: "your name", "About". */
  label: string;
  /** The piece as it shows at rest. */
  view: ReactNode;
  /**
   * Its field, while open: the ✓ and × sit at its end (one line); a field that places them itself
   * (About, in its count's row under the box) takes them.
   */
  field: ReactNode | ((acts: ReactNode) => ReactNode);
  open: boolean;
  /** Something stops the ✓ (a rule broken, nothing changed), or a save is on its way. */
  canSave: boolean;
  /** What went wrong with the last save, said under the field. */
  error?: string | null | undefined;
  onOpen: () => void;
  onSave: () => void;
  onCancel: () => void;
}
