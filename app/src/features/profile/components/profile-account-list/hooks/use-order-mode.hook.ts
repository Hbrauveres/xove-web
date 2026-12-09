import { type RefObject, useCallback, useEffect, useMemo, useState } from "react";

/**
 * Find me on's order mode: off at rest; on from Reorder; off again from Done, Esc, or a press outside
 * the card (listened to only while it's on). Esc is taken here first, so it doesn't also close the profile.
 */
export function useOrderMode(card: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false);
  const start = useCallback(() => setOn(true), []);
  const end = useCallback(() => setOn(false), []);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOn(false);
    };
    const press = (e: PointerEvent) => {
      if (card.current && e.target instanceof Node && !card.current.contains(e.target)) setOn(false);
    };
    window.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", press);
    return () => {
      window.removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", press);
    };
  }, [on, card]);
  return useMemo(() => ({ on, start, end }), [on, start, end]);
}
