import { useRef, useState } from "react";
import { Button } from "@shared/components/button";
import { Dropdown } from "@shared/components/dropdown";
import { Icon } from "@shared/components/icon";
import { PanelSection } from "@shared/components/panel-section";
import { Switch } from "@shared/components/switch";
import {
  COMMENTS_SWITCH,
  LEAVE_LABEL,
  OPTIONS_LABEL,
  OPTIONS_WIDTH,
} from "./constants/profile-comments-acts.constants";
import styles from "./profile-comments-acts.component.module.css";
import type { ProfileCommentsActsProps } from "./types/profile-comments-acts.types";

/**
 * The Comments card's acts, at its title's end: Leave a comment while they're on (its bubble alone in a
 * tight card), and on my own a "…" opening the section's options: one switch, Comments, its bubble crossed while
 * they're off. Flipping it leaves the menu open; Esc, a press outside or the "…" closes it.
 */
export function ProfileCommentsActs({ canTurn, on, writing, onTurn, onWrite }: ProfileCommentsActsProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <span className={styles.acts}>
      {on && !writing && (
        <Button variant="soft" className={styles.leave} aria-label={LEAVE_LABEL} onClick={onWrite}>
          <Icon name="comment" size={15} /> <span className={styles.words}>{LEAVE_LABEL}</span>
        </Button>
      )}
      {canTurn && (
        <span ref={anchor} className={styles.options}>
          <Button
            variant="soft"
            className={styles.more}
            aria-label={OPTIONS_LABEL}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen((was) => !was)}
          >
            <Icon name="more" size={16} />
          </Button>
          <Dropdown
            open={open}
            label={OPTIONS_LABEL}
            anchor={anchor}
            width={OPTIONS_WIDTH}
            onClose={() => setOpen(false)}
          >
            <PanelSection className={styles.section}>
              <Switch label={COMMENTS_SWITCH} icon={on ? "comment" : "comment-off"} checked={on} onToggle={onTurn} />
            </PanelSection>
          </Dropdown>
        </span>
      )}
    </span>
  );
}
