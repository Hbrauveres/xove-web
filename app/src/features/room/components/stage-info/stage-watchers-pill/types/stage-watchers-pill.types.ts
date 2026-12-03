import type { PersonCode } from "@services/xove-api-service";
import type { Friend } from "../../../../types/room-view.types";
import type { PersonId } from "../../../../types/room.types";

export interface StageWatchersPillProps {
  /** Everyone with this stream on their stage, me included. */
  watchers: Friend[];
  /** Whose stream, as the stage names them ("You" for mine). */
  sharerName: string;
  meId: PersonId;
  onProfile: (code: PersonCode, row: HTMLElement) => void;
}
