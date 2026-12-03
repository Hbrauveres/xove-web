import type { PersonId } from "../../../../types/room.types";
import type { OpenedProfile } from "../../../../types/profile-popup.types";

export interface RoomProfilePopupProps {
  opened: OpenedProfile;
  meId: PersonId;
  onClose: () => void;
}
