import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { Switch } from "@shared/components/switch";
import styles from "./profile-comments-acts.component.module.css";
import type { ProfileCommentsActsProps } from "./types/profile-comments-acts.types";

/** The Comments card's acts, at its title's end: the switch on my own, and Leave a comment while on. */
export function ProfileCommentsActs({ canTurn, on, writing, onTurn, onWrite }: ProfileCommentsActsProps) {
  return (
    <span className={styles.acts}>
      {canTurn && <Switch label="On" checked={on} onToggle={onTurn} />}
      {on && !writing && (
        <Button variant="quiet" size="sm" onClick={onWrite}>
          <Icon name="comment" size={16} /> Leave a comment
        </Button>
      )}
    </span>
  );
}
