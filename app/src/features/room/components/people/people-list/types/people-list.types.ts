import type { PeopleSession } from "../../../../stores/room-session";
import type { PersonId } from "../../../../types/room.types";

export interface PeopleListProps {
  facts: PeopleSession;
}

/** Whose card is open, and whose opens once the open one has folded. */
export interface OneCard {
  open: PersonId | null;
  next: PersonId | null;
}

/** Which edges of the list have more beyond them. */
export type ScrollMore = "none" | "top" | "bottom" | "both";
