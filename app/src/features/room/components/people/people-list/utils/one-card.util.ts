import type { PersonId } from "../../../../types/room.types";
import type { OneCard } from "../types/people-list.types";

/**
 * A row pressed: its card opens, or folds when it's the open one; with another open, that one folds
 * first and this one is next.
 */
export function cardPressed({ open, next, shown }: OneCard, id: PersonId): OneCard {
  if (open === id) return { open: null, next: null, shown };
  if (open !== null || next !== null) return { open: null, next: id, shown };
  return { open: id, next: null, shown: id };
}

/** A card folded back into its row: the next one, if any, opens. */
export const cardFolded = ({ next }: OneCard): OneCard => ({ open: next, next: null, shown: next });

/** The drawer folding: the open card folds, and none opens after it. */
export const cardsShut = ({ shown }: OneCard): OneCard => ({ open: null, next: null, shown });
