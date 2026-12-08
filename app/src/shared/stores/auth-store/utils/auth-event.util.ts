import type { XoveEvent } from "@services/event-stream-service";
import type { AuthState } from "../types/auth.types";

/**
 * Who's signed in after this event: the snapshot says it whole, but for "Is this you?", which only
 * `/api/me` knows; my access and my own name or picture change it.
 */
export function authAfter(state: AuthState, event: XoveEvent): AuthState {
  if (state.status !== "signedIn") return state;
  const { me } = state;
  switch (event.type) {
    case "snapshot":
      return event.data.me ? { status: "signedIn", me: { ...event.data.me, confirm: Boolean(me.confirm) } } : state;
    case "access.updated":
      return event.data.status === me.status ? state : { status: "signedIn", me: { ...me, status: event.data.status } };
    case "person.changed":
      return event.data.code !== me.code || (event.data.name === me.name && event.data.picture === me.picture)
        ? state
        : { status: "signedIn", me: { ...me, name: event.data.name, picture: event.data.picture } };
    default:
      return state;
  }
}
