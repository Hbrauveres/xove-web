import type { PersonCode } from "@services/xove-api-service";
import type { Friend, Sharer } from "../../../../types/room-view.types";
import type { PersonId } from "../../../../types/room.types";

export interface StageNowWatchingProps {
  sharer: Sharer | null;
  /** Everyone with this stream on their stage, me included, never the sharer. */
  watchers?: Friend[] | undefined;
  /** The face on the stage is mine and my voice is being sent: its ring turns green. */
  talking?: boolean | undefined;
  /** The others in the room, for an empty stage. */
  others?: Friend[] | undefined;
  meId: PersonId;
  /** The name or the face was pressed: open their profile under it. */
  onProfile: (code: PersonCode, from: HTMLElement) => void;
}
