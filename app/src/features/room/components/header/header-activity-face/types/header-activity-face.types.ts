import type { IconName } from "@shared/types/icon.types";
import type { RowFace } from "../../../../types/row-face.types";

export interface HeaderActivityFaceProps {
  /** Who did it; null when no one did (a reconnection): the event's icon alone. */
  face: RowFace | null;
  /** The event: on a badge on the face's corner. */
  icon: IconName;
}
