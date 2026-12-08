import type { PersonId } from "../../../../types/room.types";
import type { OneCard } from "../types/people-list.types";

/**
 * A row pressed: its card opens, or folds when it's the open one; with another open, that one folds
 * first and this one is next.
 */
export function cardPressed({ open, next }: OneCard, id: PersonId): OneCard {
  if (open === id) return { open: null, next: null };
  if (open !== null || next !== null) return { open: null, next: id };
  return { open: id, next: null };
}

/** A card folded back into its row: the next one, if any, opens. */
export const cardFolded = ({ next }: OneCard): OneCard => ({ open: next, next: null });
