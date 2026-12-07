import { Button } from "@shared/components/button";
import { wholeName } from "../../../utils/whole-name.util";
import { hueOf } from "@shared/utils/person-colour.util";
import { useRoomActivity } from "./hooks/use-room-activity.hook";
import { HeaderBell } from "../header-bell";
import { HeaderMyPictureButton } from "../header-my-picture-button";
import { HeaderFrame } from "../header-frame";
import type { HeaderAloneProps } from "./types/header-alone.types";

/**
 * The room's header on a screen opened alone: the logo, the search in the middle,
 * then Enter room, the bell (the room's activity since the screen opened) and my picture with my
 * menu. No people button, no connection, no ambilight: those are the room's. See-through, floating
 * over what's under it, with no line.
 */
export function HeaderAlone({ me, onSignOut }: HeaderAloneProps) {
  const activity = useRoomActivity(me.code, me.name);
  const friend = { id: me.code, name: wholeName(me.name), hue: hueOf(me.code), picture: me.picture, online: true };
  return (
    <HeaderFrame alone>
      <Button variant="soft" to="/room">
        Enter room
      </Button>
      <HeaderBell
        events={activity.events}
        people={activity.people}
        meId={me.code}
        connection="connected"
        isLive={() => false}
        watching={null}
        onWatch={() => undefined}
      />
      <HeaderMyPictureButton me={friend} isAdmin={me.admin} onSignOut={onSignOut} />
    </HeaderFrame>
  );
}
