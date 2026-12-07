import type { RefObject } from "react";
import type { StreamKind } from "@services/xove-api-service";
import type { Friend, Sharer } from "./room-view.types";
import type { PersonId } from "./room.types";
import type { PersonNote } from "./person-note.types";

/** Whose stream each person has on their stage, by their id. */
export type WatchingOf = Record<PersonId, { sharerId: PersonId; kind: StreamKind }>;

/** What the room knows of its people, for the drawer's two sections. */
export interface PeopleFacts {
  /** Everyone in the room. */
  people: Friend[];
  meId: PersonId;
  /** Who's live, with since when. */
  sharers: Sharer[];
  /** Who's on my stage now, or null. */
  stageId: PersonId | null;
  watchingOf: WatchingOf;
  /** When each person took their seat; missing from an older API. */
  arrivedAt: Record<PersonId, number>;
}

/** Someone in Watching: who, whether it's me, and the line under their name. */
interface WatchingPerson {
  person: Friend;
  mine: boolean;
  line: PersonNote;
}

/** The drawer's two sections: everyone live, then everyone else. */
export interface PeopleSections {
  onScreen: Sharer[];
  watching: WatchingPerson[];
}

/** The people button's hold on the drawer: whether it's open, the toggle, the button itself. */
export interface PeopleToggle {
  open: boolean;
  onToggle: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}
