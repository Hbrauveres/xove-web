import { SHARING_NOTE } from "../constants/people-button.constants";
import type { PersonNote } from "../../../../types/person-note.types";
import type { NoteWho, SharingOf, WatchingOf } from "../types/header-people-button.types";

/**
 * The line under a person's name: what they share, or whose live stream they watch; that person's
 * name apart (`name`), so it's drawn capped like every name. Me, "you", is a plain word.
 */
export function personNote(id: string, sharing: SharingOf, watchingOf: WatchingOf, who: NoteWho): PersonNote {
  const shares = sharing[id];
  const note = shares && SHARING_NOTE[`${shares.screen}-${shares.camera}`];
  if (note) return { words: note, name: null };
  // Only someone live is watched: after they stop, the watcher is just in the room.
  const watched = watchingOf[id]?.sharerId;
  const live = watched !== undefined && Object.values(sharing[watched] ?? {}).some(Boolean);
  if (!live) return { words: "In the room", name: null };
  // Me by my id, never by a name: someone may well be called "you".
  return watched === who.meId
    ? { words: "Watching you", name: null }
    : { words: "Watching", name: who.nameOf(watched) };
}
