import { type RefObject, useEffect, useRef } from "react";
import { pointInside } from "../utils/point-inside.util";

/**
 * A click outside a modal dialog asks its holder, when it's told to: a click on the dimmed page lands on the
 * dialog itself, outside its box.
 */
export function useCloseOutside(dialog: RefObject<HTMLDialogElement | null>, on: boolean, onCancel: () => void) {
  const latest = useRef(onCancel);
  useEffect(() => {
    latest.current = onCancel;
  });
  useEffect(() => {
    const shown = dialog.current;
    if (!on || !shown) return;
    const click = (e: MouseEvent) => {
      if (e.target !== shown) return;
      if (!pointInside(shown.getBoundingClientRect(), e.clientX, e.clientY)) latest.current();
    };
    shown.addEventListener("click", click);
    return () => shown.removeEventListener("click", click);
  }, [dialog, on]);
}
