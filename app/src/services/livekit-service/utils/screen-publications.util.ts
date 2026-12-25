import { Track, type RemoteParticipant } from "livekit-client";
import { CARD_HIGH, CARD_LOW } from "../constants/livekit.constants";

/** Someone's two card tracks, when their screen comes through the graphics card. */
export function cardTracksOf(p: RemoteParticipant) {
  const screens = [...p.videoTrackPublications.values()].filter((t) => t.source === Track.Source.ScreenShare);
  const low = screens.find((t) => t.trackName === CARD_LOW.name);
  const high = screens.find((t) => t.trackName === CARD_HIGH.name);
  return low && high ? { high, low } : null;
}
