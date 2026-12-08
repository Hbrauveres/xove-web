import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import styles from "./header-people-button.component.module.css";
import type { HeaderPeopleButtonProps } from "./types/header-people-button.types";

/** Who's here: a people icon and the number. It opens and folds the people drawer, lit while open. */
export function HeaderPeopleButton({ count, open, onToggle, buttonRef }: HeaderPeopleButtonProps) {
  return (
    <IconButton
      ref={buttonRef}
      variant="header"
      className={styles.button}
      aria-label={`${count} ${count === 1 ? "person" : "people"} here`}
      aria-expanded={open}
      onClick={onToggle}
    >
      <Icon name="people" size={18} />
      <span className={styles.count}>{count}</span>
    </IconButton>
  );
}
