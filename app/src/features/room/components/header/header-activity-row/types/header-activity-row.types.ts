import type { IconName } from "@shared/types/icon.types";
import type { RowFace } from "../../../../types/row-face.types";

export interface HeaderActivityRowProps {
  /** Who did it, drawn as a capped name on the first line ("You" for me); null when no one did it. */
  who: string | null;
  /** What happened, on the second line (or alone, when no one did it). */
  what: string;
  icon: IconName;
  /** Their face, with the event's icon on a badge on its corner; null for the icon alone (a reconnection). */
  face: RowFace | null;
  /** How long ago, in short. */
  ago: string;
  /** Not seen yet: a red dot beside it. */
  unseen: boolean;
  /** A live stream's start: WATCH when pointed at, or Watching for the one on my stage; null for none. */
  act: "WATCH" | "WATCHING" | null;
  /** Pressing it (watch the stream, open my profile): the row is a button, named `label`. None: plain text. */
  press?: { label: string; onPress: () => void } | undefined;
}
