import { useMemo } from "react";
import type { PeopleSession, SessionCore, StageSession } from "../types/room-session.types";

/** The people's part: who's here, who's live and on my stage, who watches whom, arrivals, the seats. */
export function useSessionPeople(core: SessionCore, stage: StageSession): PeopleSession {
  const stageId = stage.stage.big?.person.id ?? null;
  return useMemo(
    () => ({
      people: core.people,
      meId: core.me.id,
      sharers: core.sharers,
      stageId,
      watchingOf: core.watchingOf,
      arrivedAt: core.arrivedAt,
      seats: core.seats,
      meTalking: Boolean(core.video.voiceSpeaking),
    }),
    [core, stageId],
  );
}
