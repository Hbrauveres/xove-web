import type { StreamKind } from "@services/xove-api-service";
import type { Friend } from "../../../../types/room-view.types";

/** The line under a person's name, in words, and the name of who they watch apart (null for none, or me). */
export interface PersonNote {
  words: string;
  name: string | null;
}

export interface HeaderPersonRowProps {
  person: Friend;
  /** It's me: "(you)" after the name, and my profile's own words. */
  mine: boolean;
  /** Sharing something: the face's live ring. */
  onAir: boolean;
  /** My voice is being sent: my face turns green. */
  talking: boolean;
  /** The line under the name: what they share, or whose stream they watch (that name capped). */
  note: PersonNote;
  /** What they share, as icons at the end. */
  kinds: StreamKind[];
  /** The row was pressed: open their profile beside it. */
  onProfile: (row: HTMLElement) => void;
}
