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
  /** Given only while my accounts are being ordered: then the whole row moves it (held and dragged, or the
   * arrow keys), its grip at the end. */
  grip?:
    | {
        onPointerDown: (e: PointerEvent<HTMLElement>) => void;
        onPointerMove: (e: PointerEvent<HTMLElement>) => void;
        onPointerUp: () => void;
        onPointerCancel: () => void;
        onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
      }
    | undefined;
  /** Where it's drawn while a row is dragged: moved, held, settling, or put in place at once. */
  shift: RowShift;
  onChange: () => void;
  onRemove: () => void;
}
