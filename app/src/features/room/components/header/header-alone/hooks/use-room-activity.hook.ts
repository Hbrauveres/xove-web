import { useEffect, useMemo, useRef, useState } from "react";
import type { PersonCode, StreamsState } from "@services/xove-api-service";
import { eventStream } from "@services/event-stream-service";
import { activityOf, initialRoom, knownPeopleOf, roomAfter, withMe, withStreams } from "../../../../stores/room-store";
import type { RoomModel } from "../../../../types/room.types";
import type { RoomActivity } from "../types/room-activity.types";

/**
 * The room's activity on a screen opened alone: read from the tab's event stream
 * with the room's own rules (`withStreams`), from the moment the screen opened, never asking for a
 * seat. Joins and leaves aren't in it: those come from the video room, which a screen alone isn't in.
 */
export function useRoomActivity(me: PersonCode, myName: string): RoomActivity {
  const [model, setModel] = useState<RoomModel>(() => withMe(initialRoom(), me, myName));
  const room = useRef<StreamsState | null>(null);
  useEffect(() => {
    const heard = eventStream.events$.subscribe((event) => {
      if (event.type === "snapshot") {
        room.current = event.data.room;
        const now = event.data.room;
        if (now) setModel((m) => withStreams(m, now, Date.now(), true));
        return;
      }
      if (!room.current) return;
      const next = roomAfter(room.current, event, me);
      if (next === room.current) return;
      room.current = next;
      setModel((m) => withStreams(m, next, Date.now()));
    });
    return () => heard.unsubscribe();
  }, [me]);
  return useMemo(() => ({ events: activityOf(model, []), people: knownPeopleOf(model) }), [model]);
}
