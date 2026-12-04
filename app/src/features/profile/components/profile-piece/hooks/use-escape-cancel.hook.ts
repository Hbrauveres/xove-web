import { useEffect, type RefObject } from "react";

/** While open, Esc in the element cancels, and goes no further: a layer over the room stays open. */
export function useEscapeCancel(element: RefObject<HTMLElement | null>, open: boolean, onCancel: () => void) {
  useEffect(() => {
    const box = element.current;
    if (!open || !box) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    };
    box.addEventListener("keydown", escape);
    return () => box.removeEventListener("keydown", escape);
  }, [element, open, onCancel]);
}
