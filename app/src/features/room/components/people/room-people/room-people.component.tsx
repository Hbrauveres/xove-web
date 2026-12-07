import { useRoomSession } from "../../../stores/room-session";
import { PeopleDrawer } from "../people-drawer";
import type { RoomPeopleProps } from "./types/room-people.types";

/** The people drawer over the room's session: the page says whether it's open. */
export function RoomPeople({ open, onFold }: RoomPeopleProps) {
  const { people } = useRoomSession();
  return <PeopleDrawer open={open} facts={people} onFold={onFold} />;
}
