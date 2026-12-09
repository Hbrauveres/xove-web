import { useMemo } from "react";
import type { PeopleSession, SessionCore, StageSession } from "../types/room-session.types";

/** The people's part: who's here, who's live and on my stage, who watches whom, arrivals, the seats, what I hear. */
export function useSessionPeople(core: SessionCore, stage: StageSession): PeopleSession {
  const stageId = stage.stage.big?.person.id ?? null;
  const { hearOf } = stage.hearing;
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
      hearOf,
    }),
    [core, stageId, hearOf],
  );
}
