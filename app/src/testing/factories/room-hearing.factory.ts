import type { Hearing } from "../../features/room/types/sound.types";
import type { RoomHearing } from "../../features/room/types/room-hearing.types";

/** Everyone heard at full volume: what I hear from someone I haven't touched. */
export const hearsEveryone = (): Hearing => ({
  sound: { volume: 1, muted: false },
  voice: { volume: 1, muted: false },
});

/** What I hear in the room, everyone heard unless `over` says otherwise (no spies: stories use it too). */
export const aRoomHearing = (over: Partial<RoomHearing> = {}): RoomHearing => ({
  hearOf: hearsEveryone,
  setHear: () => {},
  bigHearing: null,
  voices: [],
  previewSounds: [],
  stageSound: { volume: 1, muted: false },
  ...over,
});
