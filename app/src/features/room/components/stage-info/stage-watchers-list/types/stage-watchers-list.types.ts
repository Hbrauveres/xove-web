import type { RefObject } from "react";
import type { PersonCode } from "@services/xove-api-service";
import type { Friend } from "../../../../types/room-view.types";
import type { PersonId } from "../../../../types/room.types";

export interface StageWatchersListProps {
  open: boolean;
  onClose: () => void;
  /** Its pill's wrapper. */
  anchor: RefObject<HTMLElement | null>;
  /** Whose stream they watch, as the stage names them ("You" for mine). */
  sharerName: string;
  /** Everyone with this stream on their stage, me included. */
  watchers: Friend[];
  meId: PersonId;
  /** A row was pressed: open that person's profile beside it. */
  onProfile: (code: PersonCode, row: HTMLElement) => void;
}
