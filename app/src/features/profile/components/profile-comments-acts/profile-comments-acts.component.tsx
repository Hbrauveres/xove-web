import { useRef, useState } from "react";
import { Button } from "@shared/components/button";
import { Dropdown } from "@shared/components/dropdown";
import { Icon } from "@shared/components/icon";
import { MenuRow } from "@shared/components/menu-row";
import { OPTIONS_LABEL, OPTIONS_WIDTH } from "./constants/profile-comments-acts.constants";
import styles from "./profile-comments-acts.component.module.css";
import type { ProfileCommentsActsProps } from "./types/profile-comments-acts.types";

/**
 * The Comments card's acts, at its title's end: Leave a comment while they're on, and on my own a
 * "…" holding the section's options (turning comments off, or back on).
 */
export function ProfileCommentsActs({ canTurn, on, writing, onTurn, onWrite }: ProfileCommentsActsProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const turn = () => {
    setOpen(false);
    onTurn();
  };
  return (
    <span className={styles.acts}>
      {on && !writing && (
        <Button variant="soft" onClick={onWrite}>
          <Icon name="comment" size={15} /> Leave a comment
        </Button>
      )}
      {canTurn && (
        <span ref={anchor} className={styles.options}>
          <Button
            variant="soft"
            className={styles.more}
            aria-label={OPTIONS_LABEL}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((was) => !was)}
          >
            <Icon name="more" size={16} />
          </Button>
          <Dropdown
            open={open}
            label={OPTIONS_LABEL}
            role="menu"
            anchor={anchor}
            width={OPTIONS_WIDTH}
            onClose={() => setOpen(false)}
          >
            <MenuRow
              icon="comment"
              label={on ? "Turn comments off" : "Turn comments on"}
              role="menuitem"
              onPick={turn}
            />
          </Dropdown>
        </span>
      )}
    </span>
  );
}
