import { useRoomSession } from "../../../stores/room-session";
import { PeopleDrawer } from "../people-drawer";
import { useDrawerPresence } from "./hooks/use-drawer-presence.hook";
import type { RoomPeopleProps } from "./types/room-people.types";

/** The people drawer over the room's session: the page says whether it's open; folded, it leaves the page. */
export function RoomPeople({ open, onFold }: RoomPeopleProps) {
  const { people } = useRoomSession();
  const present = useDrawerPresence(open);
  return present ? <PeopleDrawer open={open} facts={people} onFold={onFold} /> : null;
}
