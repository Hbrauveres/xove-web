import { type KeyboardEvent, type RefObject, useCallback, useMemo, useState } from "react";
import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { inOrderOf, movingBy } from "../utils/account-changes.util";
import { moved } from "../utils/moved.util";
import { useRowDrag } from "./use-row-drag.hook";

/**
 * My accounts' order: a row held and dragged moves (mouse, pen or touch), the others making room, and
 * once dropped its new order shows at once and is passed up; a row focused moves with the arrow keys,
 * each press passed up, keeping the focus on it.
 */
export function useAccountOrder(
  list: RefObject<HTMLOListElement | null>,
  accounts: Account[],
  onChange: (change: AccountsChange) => void | Promise<void>,
) {
  const [moving, setMoving] = useState<Account[] | null>(null);
  const shown = moving ?? accounts;
  const onDrop = useCallback(
    (from: number, to: number) => {
      const next = moved(shown, from, to);
      setMoving(next);
      // Shown as dropped until the save answers: then as kept (or as before, if it failed).
      void Promise.resolve(onChange(inOrderOf(next))).finally(() => setMoving(null));
    },
    [shown, onChange],
  );
  const drag = useRowDrag(list, onDrop);
  const onKeyDown = useCallback(
    (index: number) => (e: KeyboardEvent<HTMLElement>) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      const account = accounts[index];
      if (!by || !account) return;
      e.preventDefault();
      const row = e.currentTarget;
      void onChange(movingBy(account, by));
      // The row moves under the focus: it follows it to the row's new place.
      requestAnimationFrame(() => row.focus());
    },
    [accounts, onChange],
  );
  // What one row is given while ordering: held and dragged, or the arrow keys, move it.
  const gripOf = useCallback(
    (index: number) => ({
      onPointerDown: drag.onPointerDown(index),
      onPointerMove: drag.onPointerMove,
      onPointerUp: drag.onPointerUp,
      onPointerCancel: drag.onPointerUp,
      onKeyDown: onKeyDown(index),
    }),
    [drag, onKeyDown],
  );
  return useMemo(() => ({ shown, ...drag, onKeyDown, gripOf }), [shown, drag, onKeyDown, gripOf]);
}
