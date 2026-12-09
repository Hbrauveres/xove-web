import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@shared/stores/auth-store";
import { useDeviceList } from "./hooks/use-device-list.hook";
import { useDrawerSteps } from "./hooks/use-drawer-steps.hook";
import { usePeopleDrawer } from "./hooks/use-people-drawer.hook";
import { useSoundUnlock } from "./hooks/use-sound-unlock.hook";
import { RoomSessionProvider } from "../../../stores/room-session";
import { useRoomSeat, useRoomStore } from "../../../stores/room-store";
import { roomEntry } from "./utils/room-entry.util";
import { Header } from "../../header/header";
import { RoomPeople } from "../../people/room-people";
import { QueueWaitingRoom } from "../../queue/queue-waiting-room";
import { RoomError } from "../room-error";
import { RoomProfileInvite } from "../room-profile-invite";
import { RoomFooter } from "../room-footer";
import { Stage } from "../../stage/stage";
import styles from "./room-page.page.module.css";

/**
 * The whole app is one room: the stage, its controls, and who's here, in a drawer beside the
 * stage. Members only; whoever comes when every seat is taken waits for one. Once I'm in, the page
 * only lays the room out: each area reads its own part of the room.
 */
export function RoomPage() {
  const { signOut, state } = useAuth();
  const navigate = useNavigate();
  const me = state.status === "signedIn" ? state.me : null;
  const room = useRoomStore(me?.name ?? "You");
  const seat = useRoomSeat(room.store, room.model);
  // From the waiting room on: a click while waiting already unlocks the sound.
  useSoundUnlock(room.store.video.unlockAudio);
  // The names show once a camera or mic is allowed: list them again then.
  const devices = useDeviceList(`${room.video.publishing.camera}-${room.video.voice}`);
  const drawer = usePeopleDrawer();
  // Folding with a card open, the drawer stays open until the card has folded into its row.
  const [cardShown, setCardShown] = useState(false);
  const step = useDrawerSteps(drawer.open || cardShown);
  const onSignOut = useCallback(async () => {
    await signOut();
    navigate("/", { replace: true });
  }, [signOut, navigate]);

  const entry = roomEntry(room.model, room.video);
  if (!entry.ready) return <QueueWaitingRoom seat={{ ...seat, status: entry.waiting }} onSignOut={onSignOut} />;
  return (
    <RoomSessionProvider room={room} devices={devices} onSignOut={onSignOut}>
      <div className={styles.theater} data-room>
        <Header drawer={{ open: drawer.open, onToggle: drawer.toggle, buttonRef: drawer.button }} />
        {/* The stage's side, and the people drawer beside it: the stage slides left, then the drawer drops. */}
        <main className={styles.middle}>
          <div className={styles.stageSide}>
            {/* One column as wide as the stage can be: the stage and its info row share its edges. */}
            <div className={styles.column}>
              <Stage />
            </div>
          </div>
          <div className={styles.drawerSide} data-step={step}>
            <RoomPeople open={drawer.open} step={step} onFold={drawer.fold} onCardShown={setCardShown} />
          </div>
          <RoomError />
        </main>
        <RoomFooter />
      </div>
      {me && <RoomProfileInvite code={me.code} />}
    </RoomSessionProvider>
  );
}
