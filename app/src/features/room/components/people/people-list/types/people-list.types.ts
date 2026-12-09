import type { PeopleSession } from "../../../../stores/room-session";
import type { PersonId } from "../../../../types/room.types";

export interface PeopleListProps {
  facts: PeopleSession;
  /** The drawer is folding: an open card folds first. */
  folding: boolean;
  /** Whether a card is on screen (open, or still folding back into its row): the drawer waits for it. */
  onCardShown: (shown: boolean) => void;
}

/** Whose card is open, whose opens once the open one has folded, and whose card is on screen. */
export interface OneCard {
  open: PersonId | null;
  next: PersonId | null;
  shown: PersonId | null;
}

/** Which edges of the list have more beyond them. */
export type ScrollMore = "none" | "top" | "bottom" | "both";
