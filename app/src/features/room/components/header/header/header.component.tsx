import { useRoomSession } from "../../../stores/room-session";
import { HeaderBell } from "../header-bell";
import { HeaderFrame } from "../header-frame";
import { HeaderMyPictureButton } from "../header-my-picture-button";
import { HeaderPeopleButton } from "../header-people-button";

/** The room's header, full width and see-through: at the right, the bell, people and my picture. */
export function Header() {
  const { header } = useRoomSession();
  return (
    <HeaderFrame>
      <HeaderBell {...header.activity} />
      <HeaderPeopleButton {...header.people} />
      <HeaderMyPictureButton {...header.me} />
    </HeaderFrame>
  );
}
