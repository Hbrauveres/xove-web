import { useEffect } from "react";
import { eventStream } from "@services/event-stream-service";
import type { AuthState } from "../types/auth.types";
import { authAfter } from "../utils/auth-event.util";

/**
 * While someone is signed in, the tab's event stream is open, and what it says about them (let in, a
 * new name or picture) changes who's signed in at once; when the API refuses it, `onRefused` checks who's
 * signed in again (an ended session signs out). Signing out closes it.
 */
export function useAuthEvents(
  signedIn: boolean,
  update: (next: (state: AuthState) => AuthState) => void,
  onRefused: () => void,
) {
  useEffect(() => {
    if (!signedIn) {
      eventStream.disconnect();
      return;
    }
    eventStream.connect();
    const subscription = eventStream.events$.subscribe((event) => update((state) => authAfter(state, event)));
    subscription.add(eventStream.refused$.subscribe(onRefused));
    return () => subscription.unsubscribe();
  }, [signedIn, update, onRefused]);
}
