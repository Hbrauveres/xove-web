import type { Sharer } from "../types/room-view.types";
import type { Hearing } from "../types/sound.types";

/**
 * Whether I hear someone talking right now: their voice on, speaking, and not muted by me. Mine is
 * whether my voice is being sent (`meTalking`); what's measured of the others never lights it.
 */
export const heardTalking = (s: Pick<Sharer, "isMe" | "hasVoice" | "speaking">, hearing: Hearing, meTalking = false) =>
  s.isMe ? meTalking : Boolean(s.hasVoice && s.speaking && !hearing.voice.muted);
