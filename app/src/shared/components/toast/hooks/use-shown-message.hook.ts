import { useEffect, useState, useSyncExternalStore } from "react";
import { toastStore, type ToastMessage } from "@shared/stores/toast-store";
import { FADE_MS } from "../constants/toast.constants";

/** The message to say now, and the one drawn: the last stays drawn while it fades out. */
export function useShownMessage() {
  const message = useSyncExternalStore(toastStore.subscribe, toastStore.current, toastStore.current);
  const [shown, setShown] = useState<ToastMessage | null>(message);
  if (message && message !== shown) setShown(message);
  useEffect(() => {
    if (message) return;
    const gone = window.setTimeout(() => setShown(null), FADE_MS);
    return () => window.clearTimeout(gone);
  }, [message]);
  return { message, shown };
}
