import type { PersonId } from "../../../../types/room.types";
import type { OpenedProfile } from "../../../../types/profile-popup.types";

export interface RoomProfilePopupProps {
  opened: OpenedProfile;
  meId: PersonId;
  /** They're live: their face wears the red ring (never the green: talking shows in the drawer and on the stage). */
  live?: boolean | undefined;
  onClose: () => void;
}
