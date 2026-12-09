import { useEffect } from "react";
import { eventStream } from "@services/event-stream-service";
import type { AuthState } from "../types/auth.types";
import { authAfter } from "../utils/auth-event.util";

/**
 * While someone is signed in (`who`, their code), the tab's event stream is open, and what it says
 * about them (let in, a new name or picture) changes who's signed in at once; when the API refuses it,
 * `onRefused` checks who's signed in again (an ended session signs out). Signing out closes it, and
 * another person signed in opens a new one: the API opens a stream for whoever is signed in then.
 */
export function useAuthEvents(
  who: string | null,
  update: (next: (state: AuthState) => AuthState) => void,
  onRefused: () => void,
) {
  useEffect(() => {
    eventStream.disconnect();
    if (!who) return;
    eventStream.connect();
    const subscription = eventStream.events$.subscribe((event) => update((state) => authAfter(state, event)));
    subscription.add(eventStream.refused$.subscribe(onRefused));
    return () => subscription.unsubscribe();
  }, [who, update, onRefused]);
}
