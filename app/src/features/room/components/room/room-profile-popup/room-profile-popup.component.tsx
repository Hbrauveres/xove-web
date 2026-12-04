import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Panel } from "@shared/components/panel";
import { ProfileCard } from "@shared/components/profile-card";
import { useFloating } from "@shared/stores/floating-store";
import { useProfile } from "@shared/stores/profile-cache-store";
import { PROFILE_MISSING } from "./constants/room-profile-popup.constants";
import { usePopupPlace } from "./hooks/use-popup-place.hook";
import { popupLabel } from "./utils/popup-label.util";
import styles from "./room-profile-popup.component.module.css";
import type { RoomProfilePopupProps } from "./types/room-profile-popup.types";

/**
 * Someone's profile over the room, without leaving it: beside the row that opened it, or under the
 * name. One floating thing inside what opened it: Escape or a press outside closes it, and the
 * keyboard goes back to what opened it.
 */
export function RoomProfilePopup({ opened, meId, onClose }: RoomProfilePopupProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const entry = useProfile(opened.code);
  const place = usePopupPlace(panel, opened);
  const mine = opened.code === meId;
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
      {entry.status === "ready" && <ProfileCard profile={entry.profile} mine={mine} />}
      {entry.status === "loading" && <p className={styles.note}>Loading…</p>}
      {entry.status === "missing" && <p className={styles.note}>{PROFILE_MISSING}</p>}
      {entry.status === "failed" && <p className={styles.note}>{entry.message}</p>}
    </Panel>,
    document.fullscreenElement ?? document.body,
  );
}
