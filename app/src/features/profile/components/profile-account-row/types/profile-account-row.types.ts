import type { KeyboardEvent, PointerEvent } from "react";
import type { RowShift } from "../../../types/row-shift.types";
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
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: PointerEvent<HTMLElement>) => void;
    onPointerUp: () => void;
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  };
  /** Where it's drawn while a row is dragged: moved, held, or put in place at once. */
  shift: RowShift;
  onChange: () => void;
  onRemove: () => void;
}
