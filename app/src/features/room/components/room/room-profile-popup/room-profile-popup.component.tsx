import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Panel } from "@shared/components/panel";
import { ProfileCard } from "@shared/components/profile-card";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { useFloating } from "@shared/stores/floating-store";
import { useProfile } from "@shared/stores/profile-cache-store";
import { PROFILE_MISSING } from "../../../constants/profile-popup.constants";
import { usePopupPlace } from "./hooks/use-popup-place.hook";
import { popupLabel } from "../../../utils/popup-label.util";
import styles from "./room-profile-popup.component.module.css";
import type { RoomProfilePopupProps } from "./types/room-profile-popup.types";

/**
 * Someone's profile over the room, without leaving it: beside the row that opened it, or under the
 * name. One floating thing inside what opened it: Escape or a press outside closes it, and the
 * keyboard goes back to what opened it. Its name opens the full profile, grown from the popup.
 */
export function RoomProfilePopup({ opened, meId, live, onClose }: RoomProfilePopupProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const entry = useProfile(opened.code);
  const place = usePopupPlace(panel, opened);
  const mine = opened.code === meId;
  const openScreen = useOpenScreen();
  // The full profile grows from where the popup is; the popup's gone once the layer's up.
  const openProfile = () => {
    const box = panel.current?.getBoundingClientRect();
    openScreen(`/u/${opened.code}`, box && { left: box.left, top: box.top, width: box.width, height: box.height });
    onClose();
  };
  useFloating({ open: true, kind: "opened", close: onClose, area: () => panel.current, anchor: () => opened.anchor });
  useEffect(() => panel.current?.focus(), []);

  return createPortal(
    <Panel
      as="dialog"
      dialogRef={panel}
      aria-label={popupLabel(entry, mine)}
      tabIndex={-1}
      className={styles.popup}
      style={place ?? undefined}
      data-placed={place ? true : undefined}
    >
      {entry.status === "ready" && <ProfileCard profile={entry.profile} mine={mine} onOpen={openProfile} live={live} />}
      {entry.status === "loading" && <p className={styles.note}>Loading…</p>}
      {entry.status === "missing" && <p className={styles.note}>{PROFILE_MISSING}</p>}
      {entry.status === "failed" && <p className={styles.note}>{entry.message}</p>}
    </Panel>,
    document.fullscreenElement ?? document.body,
  );
}
