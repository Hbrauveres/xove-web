import { type RefObject, useEffect } from "react";

/**
 * Escape from anywhere in the card folds the card, and only the card: the key stops there, so the
 * drawer around it stays open (a second Escape, from the row, folds the drawer).
 */
export function useEscapeFolds(card: RefObject<HTMLElement | null>, onFold: () => void) {
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onFold();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [card, onFold]);
}
