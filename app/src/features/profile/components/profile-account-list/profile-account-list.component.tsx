import { useRef } from "react";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { SoftCard } from "@shared/components/soft-card";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import { ACCOUNTS_MAX, POPUP_ACCOUNTS } from "../../constants/profile-rules.constants";
import { ACCOUNT_REMOVE_NOTE, ACCOUNTS_EMPTY, ACCOUNTS_NOTE } from "../../constants/profile-words.constants";
import { ProfileAccountDialog } from "../profile-account-dialog";
import { ProfileAccountRow } from "../profile-account-row";
import { ProfileEmptyBox } from "../profile-empty-box";
import { ProfileRemoveQuestion } from "../profile-remove-question";
import { useAccountEdits } from "./hooks/use-account-edits.hook";
import { useAccountOrder } from "./hooks/use-account-order.hook";
import styles from "./profile-account-list.component.module.css";
import type { ProfileAccountListProps } from "./types/profile-account-list.types";

/**
 * "Find me on" on my own profile, edited where it is: each account with its grip (drag, or the arrow
 * keys), change and remove when pointed at; each change passed up at once, a removal only once
 * confirmed. Up to 8, one per network; none yet is a box to fill.
 */
export function ProfileAccountList({ accounts, onChange }: ProfileAccountListProps) {
  const list = useRef<HTMLOListElement>(null);
  const order = useAccountOrder(list, accounts, onChange);
  const edit = useAccountEdits(onChange);
  const windows = (
    <>
      {edit.open && (
        <ProfileAccountDialog
          account={edit.open === "new" ? null : edit.open}
          taken={accounts.map((a) => a.network)}
          onClose={edit.close}
          onDone={edit.put}
        />
      )}
      {edit.asking && (
        <ProfileRemoveQuestion
          question={`Remove ${BRAND_ICONS[edit.asking.network].title}?`}
          note={ACCOUNT_REMOVE_NOTE}
          onConfirm={() => edit.asking && edit.remove(edit.asking)}
          onCancel={edit.keep}
        />
      )}
    </>
  );
  if (accounts.length === 0)
    return (
      <>
        <ProfileEmptyBox {...ACCOUNTS_EMPTY} onAdd={edit.add} />
        {windows}
      </>
    );
  return (
    <SoftCard title={ACCOUNTS_EMPTY.title} note={ACCOUNTS_NOTE}>
      <ol ref={list} className={styles.rows}>
        {order.shown.map((a, i) => (
          <ProfileAccountRow
            key={a.network}
            account={a}
            place={i + 1}
            of={accounts.length}
            pastPopup={i === POPUP_ACCOUNTS}
            grip={{ ...order, onPointerDown: order.onPointerDown(i), onKeyDown: order.onKeyDown(i) }}
            onChange={() => edit.change(a)}
            onRemove={() => edit.ask(a)}
          />
        ))}
      </ol>
      {accounts.length > POPUP_ACCOUNTS && <p className={styles.past}>From the 6th, only on your page.</p>}
      {accounts.length < ACCOUNTS_MAX && (
        <span>
          <Button variant="soft" onClick={edit.add}>
            <Icon name="plus" size={15} /> {ACCOUNTS_EMPTY.add}
          </Button>
        </span>
      )}
      {windows}
    </SoftCard>
  );
}
