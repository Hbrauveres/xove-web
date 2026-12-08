import type { ReactNode } from "react";
import type { Friend } from "../../../../types/room-view.types";

export interface PeopleRowProps {
  person: Friend;
  /** It's me: "(you)" after my name, "Your profile" when unfolded. */
  mine: boolean;
  /** Live: the red ring on the face. */
  live: boolean;
  /** Live and my voice sent: the ring turns green. */
  talking?: boolean | undefined;
  /** The quiet line under the name. */
  line: ReactNode;
  /** What ends the row (what they share, since when). */
  end?: ReactNode;
  /** Unfolded into the profile card. */
  open: boolean;
  /** A press on the row, or the card's fold. */
  onToggle: () => void;
  /** Folded back into the row, once the fold ends. */
  onFolded: () => void;
}
