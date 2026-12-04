import type { Friend } from "../../../../types/room-view.types";

/** The latest event, as the bell says it. */
export interface LatestActivity {
  id: string;
  text: string;
  /** How long ago, short: "now", "4 min". */
  ago: string;
  actor: Friend | undefined;
}
