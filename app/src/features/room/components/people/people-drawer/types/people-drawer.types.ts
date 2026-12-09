import type { PeopleSession } from "../../../../stores/room-session";
import type { DrawerStep } from "../../../../types/drawer-step.types";

export interface PeopleDrawerProps {
  /** Unfolded beside the stage; folded, it can't be reached. */
  open: boolean;
  /** Where it is in its motion: rolled up, unrolling, its content appearing, open, or the other way. */
  step: DrawerStep;
  facts: PeopleSession;
  /** Its up arrow, or Escape inside it. */
  onFold: () => void;
}

/** The drawer's two tabs. */
export type DrawerTab = "people" | "chat";
