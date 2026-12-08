import type { PersonNote } from "../../../../types/person-note.types";
import type { PersonId } from "../../../../types/room.types";
import type { WatchingOf } from "../../../../types/people.types";

/** Who's who for a line: me, by my id, and everyone else's name. */
interface LineWho {
  meId: PersonId;
  nameOf: (id: PersonId) => string;
}

/**
 * The line under a name in Watching: whom they watch, that name apart (drawn capped like every
 * name), "Watching you" for me by my id, or "Hanging around" when they watch nobody live.
 */
export function personLine(
  watch: WatchingOf[PersonId] | undefined,
  live: ReadonlySet<PersonId>,
  who: LineWho,
): PersonNote {
  if (!watch || !live.has(watch.sharerId)) return { words: "Hanging around", name: null };
  if (watch.sharerId === who.meId) return { words: "Watching you", name: null };
  return { words: "Watching", name: who.nameOf(watch.sharerId) };
}
