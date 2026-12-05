import { type KeyboardEvent, type PointerEvent, type RefObject, useCallback, useMemo, useRef, useState } from "react";
import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { inOrderOf, movingBy } from "../utils/account-changes.util";
import { moved } from "../utils/moved.util";
import { rowAt } from "../utils/row-at.util";

/**
 * My accounts' order: a grip held and dragged moves its row as it passes the others (mouse, pen or
 * touch), shown at once and passed up once, when it's dropped; a grip focused moves its row with the
 * arrow keys, each press passed up, keeping the focus on it.
 */
export function useAccountOrder(
  list: RefObject<HTMLOListElement | null>,
  accounts: Account[],
  onChange: (change: AccountsChange) => void | Promise<void>,
) {
  const dragged = useRef<number | null>(null);
  const [moving, setMoving] = useState<Account[] | null>(null);
  const shown = moving ?? accounts;
  const onPointerDown = useCallback(
    (index: number) => (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragged.current = index;
    },
    [],
  );
  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLButtonElement>) => {
      const from = dragged.current;
      if (from === null || !list.current) return;
      const rows = [...list.current.children].map((row) => row.getBoundingClientRect());
      const over = rowAt(rows, e.clientY);
      if (over === null || over === from) return;
      setMoving(moved(shown, from, over));
      dragged.current = over;
    },
    [list, shown],
  );
  const onPointerUp = useCallback(() => {
    dragged.current = null;
    if (!moving) return;
    // Shown as dropped until the save answers: then as kept (or as before, if it failed).
    void Promise.resolve(onChange(inOrderOf(moving))).finally(() => setMoving(null));
  }, [moving, onChange]);
  const onKeyDown = useCallback(
    (index: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      const account = accounts[index];
      if (!by || !account) return;
      e.preventDefault();
      const grip = e.currentTarget;
      void onChange(movingBy(account, by));
      // The row moves under the focus: it follows it to the row's new place.
      requestAnimationFrame(() => grip.focus());
    },
    [accounts, onChange],
  );
  return useMemo(
    () => ({ shown, onPointerDown, onPointerMove, onPointerUp, onKeyDown }),
    [shown, onPointerDown, onPointerMove, onPointerUp, onKeyDown],
  );
}
