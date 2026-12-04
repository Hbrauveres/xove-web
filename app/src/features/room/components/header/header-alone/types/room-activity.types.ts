import type { ActivityEvent, Friend } from "../../../../types/room-view.types";

/** The bell's part on a screen alone: what happened in the room, and who it names. */
export interface RoomActivity {
  events: ActivityEvent[];
  people: Friend[];
}
