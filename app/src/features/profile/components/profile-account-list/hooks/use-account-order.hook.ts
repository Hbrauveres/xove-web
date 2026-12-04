import { type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import type { Account } from "@services/xove-api-service";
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
  onChange: (accounts: Account[]) => void | Promise<void>,
) {
  const dragged = useRef<number | null>(null);
  const [moving, setMoving] = useState<Account[] | null>(null);
  const shown = moving ?? accounts;
  return {
    shown,
    onPointerDown: (index: number) => (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragged.current = index;
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      const from = dragged.current;
      if (from === null || !list.current) return;
      const over = rowAt(
        [...list.current.children].map((row) => row.getBoundingClientRect()),
        e.clientY,
      );
      if (over === null || over === from) return;
      setMoving(moved(shown, from, over));
      dragged.current = over;
    },
    onPointerUp: () => {
      dragged.current = null;
      if (!moving) return;
      // Shown as dropped until the save answers: then as kept (or as before, if it failed).
      void Promise.resolve(onChange(moving)).finally(() => setMoving(null));
    },
    onKeyDown: (index: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      const grip = e.currentTarget;
      void onChange(moved(accounts, index, index + by));
      // The row moves under the focus: it follows it to the row's new place.
      requestAnimationFrame(() => grip.focus());
    },
  };
}
