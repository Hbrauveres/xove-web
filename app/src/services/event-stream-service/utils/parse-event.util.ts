import { EVENT_TYPES } from "../constants/event-stream.constants";
import type { XoveEvent } from "../types/xove-event.types";

/** A message of a type this app knows, with an object for data. Its shape is the API's word. */
function isKnownEvent(message: { type: string; data: unknown }): message is XoveEvent {
  const known = EVENT_TYPES.some((type) => type === message.type);
  return known && message.data !== null && typeof message.data === "object";
}

/** One message of the stream as an event; null for a type this app doesn't know, or broken data. */
export function parseEvent(type: string, data: string): XoveEvent | null {
  try {
    const message: { type: string; data: unknown } = { type, data: JSON.parse(data) };
    return isKnownEvent(message) ? message : null;
  } catch {
    return null;
  }
}
