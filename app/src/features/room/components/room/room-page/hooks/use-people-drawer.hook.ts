import { useCallback, useRef, useState } from "react";

/**
 * The people drawer, open or folded: folded on every visit; the people button toggles it, and a
 * fold from inside (its up arrow, Escape) gives the keyboard back to that button.
 */
export function usePeopleDrawer() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const toggle = useCallback(() => setOpen((o) => !o), []);
  const fold = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);
  return { open, toggle, fold, button };
}
