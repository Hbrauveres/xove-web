import type { ReactNode } from "react";

export interface ProfilePieceProps {
  /** What it is, said by its pencil and its buttons: "your name", "About". */
  label: string;
  /** The piece as it shows at rest. */
  view: ReactNode;
  /** Its field, while open. */
  field: ReactNode;
  open: boolean;
  /** end: the ✓ and × at the field's end (one line); foot: under it (a box of text). */
  place: "end" | "foot";
  /** Something stops the ✓ (a rule broken, nothing changed), or a save is on its way. */
  canSave: boolean;
  /** What went wrong with the last save, said under the field. */
  error?: string | null | undefined;
  /** What the foot says beside the ✓ and × (About's count). */
  aside?: ReactNode;
  onOpen: () => void;
  onSave: () => void;
  onCancel: () => void;
}
