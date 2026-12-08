import { useId } from "react";
import { Button } from "@shared/components/button";
import { Face } from "@shared/components/face";
import { Modal } from "@shared/components/modal";
import { ProfileBanner } from "@shared/components/profile-banner";
import { writtenCode } from "@shared/utils/code-format.util";
import { hueOf } from "@shared/utils/person-colour.util";
import { INVITE_COPY, INVITE_FACE } from "./constants/room-profile-invite.constants";
import { useProfileInvite } from "./hooks/use-profile-invite.hook";
import styles from "./room-profile-invite.component.module.css";
import type { RoomProfileInviteProps } from "./types/room-profile-invite.types";

/**
 * Asks me, a member from before profiles, once, to set my profile up: my banner and picture as friends
 * see them now, what a profile can hold (all still empty), and two answers; nothing when it isn't due.
 * The room waits dimmed behind it; a click there does nothing, Escape is Not now.
 */
export function RoomProfileInvite({ code }: RoomProfileInviteProps) {
  const line = useId();
  const { profile, setUp, notNow } = useProfileInvite(code);
  if (!profile) return null;
  const hue = hueOf(profile.code);
  return (
    <Modal
      title={INVITE_COPY.title}
      size="sm"
      centred
      describedBy={line}
      onCancel={notNow}
      cover={
        <div className={styles.top}>
          <ProfileBanner banner={null} code={profile.code} hue={hue} size="card" />
          <div className={styles.who}>
            <span className={styles.face}>
              <Face name={profile.name} hue={hue} photo={null} size={INVITE_FACE} />
            </span>
            <p className={styles.name}>{profile.name}</p>
            <p className={styles.code}>{writtenCode(profile.code)}</p>
          </div>
        </div>
      }
      actions={
        <div className={styles.answers}>
          {/* The way in first, as the seat offer's Enter room: the window opens with the focus on it. */}
          <Button pill onClick={setUp}>
            {INVITE_COPY.setUp}
          </Button>
          <Button variant="ghost" pill onClick={notNow}>
            {INVITE_COPY.notNow}
          </Button>
        </div>
      }
    >
      <p id={line} className={styles.line}>
        {INVITE_COPY.line}
      </p>
      <ul className={styles.tiles} aria-label={INVITE_COPY.tilesLabel}>
        {INVITE_COPY.tiles.map((tile) => (
          <li key={tile.name} className={styles.tile}>
            <span className={styles.tileName}>{tile.name}</span>
            {tile.now}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
