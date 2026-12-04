import type { Friend } from "../../../../types/room-view.types";
import type { PersonId } from "../../../../types/room.types";

/** Me first, then everyone else as the room lists them. */
export const watchersOrder = (watchers: Friend[], meId: PersonId) => [
  ...watchers.filter((p) => p.id === meId),
  ...watchers.filter((p) => p.id !== meId),
];
