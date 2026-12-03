import { MARK_BAR_PX } from "@shared/constants/mark.constants";
import { Wordmark } from "@shared/components/wordmark";
import { useRoomSession } from "../../../stores/room-session";
import { HeaderBell } from "../header-bell";
import { HeaderMyPictureButton } from "../header-my-picture-button";
import { HeaderPeopleButton } from "../header-people-button";
import { HeaderSearch } from "../header-search";
import styles from "./header.component.module.css";

/**
 * The room's header, full width and see-through: the logo at the left, and every button at the
 * right, in order: search, the bell, people, my picture.
 */
export function Header() {
  const { header } = useRoomSession();
  return (
    <header className={styles.header}>
      <span className={styles.logo}>
        <Wordmark height={MARK_BAR_PX} />
      </span>
      <div className={styles.right}>
        <HeaderSearch meId={header.people.meId} />
        <HeaderBell {...header.activity} />
        <HeaderPeopleButton {...header.people} />
        <HeaderMyPictureButton {...header.me} />
      </div>
    </header>
  );
}
