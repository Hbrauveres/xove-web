import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { ACCOUNTS_DONE, ACCOUNTS_REORDER } from "../../constants/profile-words.constants";
import styles from "./profile-accounts-order.component.module.css";
import type { ProfileAccountsOrderProps } from "./types/profile-accounts-order.types";

/** Find me on's act on its title line: Reorder (its arrows alone, round) at rest, Done while ordering. */
export function ProfileAccountsOrder({ ordering, onStart, onEnd }: ProfileAccountsOrderProps) {
  if (ordering)
    return (
      <Button variant="light" size="sm" pill onClick={onEnd}>
        {ACCOUNTS_DONE}
      </Button>
    );
  return (
    <Button variant="soft" className={styles.reorder} aria-label={ACCOUNTS_REORDER} onClick={onStart}>
      <Icon name="reorder" size={16} />
    </Button>
  );
}
