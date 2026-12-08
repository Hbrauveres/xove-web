import { type KeyboardEvent, useEffect, useRef } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { ProfileCard } from "@shared/components/profile-card";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { useProfile } from "@shared/stores/profile-cache-store";
import { PROFILE_MISSING } from "../../../constants/profile-popup.constants";
import { popupLabel } from "../../../utils/popup-label.util";
import { FOLD_ICON_SIZE } from "./constants/people-card.constants";
import styles from "./people-card.component.module.css";
import type { PeopleCardProps } from "./types/people-card.types";

/**
 * Someone's profile unfolded in the drawer, in their row's place: grey shapes while it loads, then
 * the card, the keyboard on its name. Its ✕, Escape or a press on its top folds it back; its name
 * opens the full profile, grown from the card.
 */
export function PeopleCard({ code, mine, live, talking, onFold }: PeopleCardProps) {
  const card = useRef<HTMLDivElement>(null);
  const entry = useProfile(code);
  const openScreen = useOpenScreen();
  const label = popupLabel(entry, mine);
  const ready = entry.status === "ready";
  const openProfile = () => {
    const box = card.current?.getBoundingClientRect();
    openScreen(`/u/${code}`, box && { left: box.left, top: box.top, width: box.width, height: box.height });
  };
  // Once it's there, the keyboard goes to its name, the way into the full profile.
  useEffect(() => {
    if (ready) card.current?.querySelector<HTMLElement>("article button")?.focus();
  }, [ready]);
  // Escape folds the card, not the drawer around it.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    onFold();
  };

  return (
    <div ref={card} className={styles.card} onKeyDown={onKeyDown}>
      <div className={styles.top} data-testid="people-card-top" aria-hidden="true" onClick={onFold} />
      <IconButton variant="close" className={styles.fold} aria-label={`Fold ${label}`} onClick={onFold}>
        <Icon name="close" size={FOLD_ICON_SIZE} />
      </IconButton>
      {ready && <ProfileCard profile={entry.profile} mine={mine} onOpen={openProfile} live={live} talking={talking} />}
      {entry.status === "loading" && (
        <div className={styles.shapes} role="status" aria-label="Loading the profile">
          <span className={styles.banner} />
          <span className={styles.face} />
          <span className={styles.lineLong} />
          <span className={styles.lineShort} />
        </div>
      )}
      {entry.status === "missing" && <p className={styles.note}>{PROFILE_MISSING}</p>}
      {entry.status === "failed" && <p className={styles.note}>{entry.message}</p>}
    </div>
  );
}
