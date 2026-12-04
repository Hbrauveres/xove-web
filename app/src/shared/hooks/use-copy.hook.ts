import { createElement, useCallback } from "react";
import { Icon } from "@shared/components/icon";
import { toastStore } from "@shared/stores/toast-store";

/** Copies a text, then says what was copied in the toast; a refused copy says so instead. */
export function useCopy() {
  return useCallback(async (text: string, said: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toastStore.show(said, createElement(Icon, { name: "copy", size: 16 }));
    } catch {
      toastStore.show("Couldn't copy. Try again.");
    }
  }, []);
}
