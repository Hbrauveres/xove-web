import type { KeyboardEvent, PointerEvent } from "react";
import type { Account } from "@services/xove-api-service";

export interface ProfileAccountRowProps {
  account: Account;
  /** Its place, from 1, and how many there are: said on its grip. */
  place: number;
  of: number;
  /** The first one the popup leaves out: a line above it. */
  pastPopup: boolean;
  /** Whether my accounts are being ordered: then the whole row moves it, its grip at the end. */
  ordering: boolean;
  /** While ordering: held and dragged, or the arrow keys, move it. */
  grip: {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => void;
    onPointerUp: () => void;
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  };
  onChange: () => void;
  onRemove: () => void;
}
