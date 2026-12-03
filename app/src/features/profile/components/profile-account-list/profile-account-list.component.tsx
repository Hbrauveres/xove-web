import { useRef, useState } from "react";
import type { Account } from "@services/xove-api-service";
import { Button } from "@shared/components/button";
import { ControlLabel } from "@shared/components/control-label";
import { Icon } from "@shared/components/icon";
import { ACCOUNTS_MAX, POPUP_ACCOUNTS } from "../../constants/profile-rules.constants";
import { ProfileAccountDialog } from "../profile-account-dialog";
import { ProfileAccountRow } from "../profile-account-row";
import { useAccountOrder } from "./hooks/use-account-order.hook";
import styles from "./profile-account-list.component.module.css";
import type { ProfileAccountListProps } from "./types/profile-account-list.types";

/**
 * "Find me on" in edit mode: each account with its grip (drag, or the arrow keys), change and
 * remove; a line marks where the popup stops showing them. Up to 8, one per network.
 */
export function ProfileAccountList({ accounts, onChange }: ProfileAccountListProps) {
  const list = useRef<HTMLOListElement>(null);
  const order = useAccountOrder(list, accounts, onChange);
  const [open, setOpen] = useState<Account | "new" | null>(null);
  const put = (account: Account) => {
    const at = accounts.findIndex((a) => a.network === account.network);
    onChange(at < 0 ? [...accounts, account] : accounts.map((a, i) => (i === at ? account : a)));
    setOpen(null);
  };
  return (
    <section className={styles.list} aria-label="Find me on">
      <ControlLabel>{`Find me on (optional, up to ${ACCOUNTS_MAX}; drag to order)`}</ControlLabel>
      <ol ref={list} className={styles.rows}>
        {accounts.map((a, i) => (
          <ProfileAccountRow
            key={a.network}
            account={a}
            place={i + 1}
            of={accounts.length}
            pastPopup={i === POPUP_ACCOUNTS}
            grip={{ ...order, onPointerDown: order.onPointerDown(i), onKeyDown: order.onKeyDown(i) }}
            onChange={() => setOpen(a)}
            onRemove={() => onChange(accounts.filter((x) => x !== a))}
          />
        ))}
      </ol>
      {accounts.length > POPUP_ACCOUNTS && <p className={styles.past}>From the 6th, only on your page.</p>}
      {accounts.length < ACCOUNTS_MAX && (
        <Button size="sm" variant="ghost" onClick={() => setOpen("new")}>
          <Icon name="plus" size={16} /> Add an account
        </Button>
      )}
      {open && (
        <ProfileAccountDialog
          account={open === "new" ? null : open}
          taken={accounts.map((a) => a.network)}
          onClose={() => setOpen(null)}
          onDone={put}
        />
      )}
    </section>
  );
}
