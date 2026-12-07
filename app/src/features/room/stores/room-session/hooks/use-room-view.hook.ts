import { useMemo } from "react";
import type { VideoRoomState } from "@services/livekit-service";
import { wholeName } from "../../../utils/whole-name.util";
import { knownPeopleOf, myLiveOf, peopleOf, personOf, sharersOf, watchingOf } from "../../room-store";
import type { RoomModel } from "../../../types/room.types";

/** What the room shows, from the store: me, who's here and was, the sharers with their media, my live streams. */
export function useRoomView(model: RoomModel, video: VideoRoomState, myName: string) {
  const { streams, me: myId, names, pictures, present, watching } = model;
  const myLive = useMemo(() => myLiveOf({ streams, me: myId }), [streams, myId]);
  // Until the room names me (only when the video access failed), my account's name stands in.
  const me = useMemo(
    () => (myId ? personOf({ names, pictures }, myId) : { ...personOf({ names }, ""), name: wholeName(myName) }),
    [myId, names, pictures, myName],
  );
  const sharers = useMemo(
    () => sharersOf({ streams, me: myId, names, pictures }, video),
    [streams, myId, names, pictures, video],
  );
  const people = useMemo(
    () =>
      myId
        ? peopleOf({ me: myId, present, names, pictures })
        : [me, ...peopleOf({ me: null, present, names, pictures })],
    [myId, present, names, pictures, me],
  );
  const knownPeople = useMemo(
    () => knownPeopleOf({ me: myId, present, names, pictures }),
    [myId, present, names, pictures],
  );
  const watches = useMemo(() => watchingOf({ watching }), [watching]);
  return useMemo(
    () => ({ me, people, knownPeople, sharers, myLive, watchingOf: watches }),
    [me, people, knownPeople, sharers, myLive, watches],
  );
}
