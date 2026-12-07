import { type KeyboardEvent, useCallback } from "react";

/**
 * Escape with the focus in the drawer folds it. Anything floating takes Escape first (the floating
 * store stops it before it gets here), and an open card folds itself and stops it too.
 */
export function useDrawerEscape(onFold: () => void) {
  return useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.stopPropagation();
      onFold();
    },
    [onFold],
  );
}
