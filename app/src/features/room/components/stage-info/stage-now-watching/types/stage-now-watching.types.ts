import type { PersonCode } from "@services/xove-api-service";
import type { Friend, Sharer } from "../../../../types/room-view.types";

export interface StageNowWatchingProps {
  sharer: Sharer | null;
  /** The face on the stage is mine and my voice is being sent: its ring turns green. */
  talking?: boolean | undefined;
  /** The others in the room, for an empty stage. */
  others?: Friend[] | undefined;
  /** The name or the face was pressed: open their profile, in the one place the stage's popup opens. */
  onProfile: (code: PersonCode, from: HTMLElement) => void;
}
