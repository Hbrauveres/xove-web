import { type Ref, useCallback, useEffect, useRef } from "react";
import { passRef } from "../utils/pass-ref.util";

/**
 * The dialog element, shown as a modal while it's on the page and closed when it leaves; also handed to the holder's
 * own `ref`. Gives the element (for the other hooks) and the ref to put on it.
 */
export function useShownDialog(ref: Ref<HTMLDialogElement> | undefined) {
  const dialog = useRef<HTMLDialogElement>(null);
  const setDialog = useCallback(
    (element: HTMLDialogElement | null) => {
      dialog.current = element;
      passRef(ref, element);
    },
    [ref],
  );
  useEffect(() => {
    const shown = dialog.current;
    shown?.showModal();
    return () => shown?.close();
  }, []);
  return { dialog, setDialog };
}
