import { useRoomSession } from "../../../stores/room-session";
import { PeopleDrawer } from "../people-drawer";
import type { RoomPeopleProps } from "./types/room-people.types";

/** The people drawer over the room's session: the page says whether it's open and its step; folded, it's gone. */
export function RoomPeople({ open, step, onFold, onCardShown }: RoomPeopleProps) {
  const { people } = useRoomSession();
  if (step === "folded") return null;
  return <PeopleDrawer open={open} step={step} facts={people} onFold={onFold} onCardShown={onCardShown} />;
}
