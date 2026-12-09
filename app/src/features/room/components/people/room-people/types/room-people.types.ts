import type { DrawerStep } from "../../../../types/drawer-step.types";

export interface RoomPeopleProps {
  open: boolean;
  /** Where the drawer is in its motion: at `folded` it leaves the page. */
  step: DrawerStep;
  onFold: () => void;
}
