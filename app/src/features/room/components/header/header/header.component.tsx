import { useRoomSession } from "../../../stores/room-session";
import { HeaderBell } from "../header-bell";
import { HeaderFrame } from "../header-frame";
import { HeaderMyPictureButton } from "../header-my-picture-button";
import { HeaderPeopleButton } from "../header-people-button";
import type { HeaderProps } from "./types/header.types";

/**
 * The room's header, full width and see-through: at the right, the bell, people (the drawer's toggle)
 * and my picture.
 */
export function Header({ drawer }: HeaderProps) {
  const { header, people } = useRoomSession();
  return (
    <HeaderFrame>
      <HeaderBell {...header.activity} />
      <HeaderPeopleButton {...drawer} count={people.people.length} />
      <HeaderMyPictureButton {...header.me} />
    </HeaderFrame>
  );
}
