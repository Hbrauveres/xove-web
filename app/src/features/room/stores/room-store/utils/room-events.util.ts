import type { PersonCode, StreamsState } from "@services/xove-api-service";
import type { XoveEvent } from "@services/event-stream-service";

type Here = NonNullable<StreamsState["here"]>[number];
type Watch = NonNullable<StreamsState["watching"]>[number];
type Named = { code: PersonCode; name: string; picture: string | null };

/** The stream places left once these streams are live. */
const freeWith = (room: StreamsState, streams: StreamsState["streams"]) =>
  Math.max(0, room.free + room.streams.length - streams.length);

const withoutCode = <T extends { code: PersonCode }>(list: T[] | undefined, code: PersonCode) =>
  (list ?? []).filter((item) => item.code !== code);

/**
 * The room after one of its events, as the API would describe it to me (`mine` against my code);
 * the same room for an event about something else. Applying an event twice changes nothing more.
 */
export function roomAfter(room: StreamsState, event: XoveEvent, me: PersonCode): StreamsState {
  return watchesAfter(peopleAfter(streamsAfter(room, event, me), event, me), event, me);
}

/** The live streams, and the places they leave. */
function streamsAfter(room: StreamsState, event: XoveEvent, me: PersonCode): StreamsState {
  if (event.type === "stream.updated") {
    const updated = { ...event.data, mine: event.data.code === me };
    const at = room.streams.findIndex((s) => s.code === updated.code && s.kind === updated.kind);
    const streams = at < 0 ? [...room.streams, updated] : room.streams.map((s, i) => (i === at ? updated : s));
    return { ...room, streams, free: freeWith(room, streams) };
  }
  if (event.type === "stream.ended") {
    const { code, kind } = event.data;
    const streams = room.streams.filter((s) => !(s.code === code && s.kind === kind));
    return streams.length === room.streams.length ? room : { ...room, streams, free: freeWith(room, streams) };
  }
  return room;
}

/** Who's here, how full the room is, and everyone's name and picture. */
function peopleAfter(room: StreamsState, event: XoveEvent, me: PersonCode): StreamsState {
  switch (event.type) {
    case "seats.updated":
      return { ...room, seats: event.data };
    case "person.arrived": {
      const arrived: Here = { ...event.data, mine: event.data.code === me };
      return { ...room, here: [...withoutCode(room.here, arrived.code), arrived] };
    }
    case "person.left":
      return { ...room, here: withoutCode(room.here, event.data.code) };
    case "person.changed":
      return withPerson(room, event.data);
    default:
      return room;
  }
}

/** Who watches what: one stage each. */
function watchesAfter(room: StreamsState, event: XoveEvent, me: PersonCode): StreamsState {
  if (event.type === "watch.updated") {
    const watch: Watch = { ...event.data, mine: event.data.code === me };
    return { ...room, watching: [...withoutCode(room.watching, watch.code), watch] };
  }
  if (event.type === "watch.cleared") return { ...room, watching: withoutCode(room.watching, event.data.code) };
  return room;
}

/** Their new name and picture, on their streams and wherever the room says they're here. */
function withPerson(room: StreamsState, person: Named): StreamsState {
  const rename = <T extends Named>(item: T): T =>
    item.code === person.code ? { ...item, name: person.name, picture: person.picture } : item;
  const streams = room.streams.map(rename);
  return room.here ? { ...room, streams, here: room.here.map(rename) } : { ...room, streams };
}
