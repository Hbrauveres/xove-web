import { type RefObject, useCallback, useEffect, useMemo, useState } from "react";

/**
 * Find me on's order mode: off at rest; on from Reorder; off again from Done, Esc, a press outside the card
 * or the focus leaving it (listened to only while it's on). Esc is taken here first, its default too, so it
 * doesn't also close the profile (a modal dialog closes on Esc's default).
 */
export function useOrderMode(card: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false);
  const start = useCallback(() => setOn(true), []);
  const end = useCallback(() => setOn(false), []);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setOn(false);
    };
    const outside = (target: EventTarget | null) =>
      card.current !== null && target instanceof Node && !card.current.contains(target);
    const press = (e: PointerEvent) => {
      if (outside(e.target)) setOn(false);
    };
    const leave = (e: FocusEvent) => {
      if (outside(e.relatedTarget)) setOn(false);
    };
    const el = card.current;
    window.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", press);
    el?.addEventListener("focusout", leave);
    return () => {
      window.removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", press);
      el?.removeEventListener("focusout", leave);
    };
  }, [on, card]);
  return useMemo(() => ({ on, start, end }), [on, start, end]);
}
