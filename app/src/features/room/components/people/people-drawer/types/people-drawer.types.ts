import type { PeopleSession } from "../../../../stores/room-session";

export interface PeopleDrawerProps {
  /** Unfolded beside the stage; folded, it can't be reached. */
  open: boolean;
  facts: PeopleSession;
  /** Its up arrow, or Escape inside it. */
  onFold: () => void;
}

/** The drawer's two tabs. */
export type DrawerTab = "people" | "chat";
