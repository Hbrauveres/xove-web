import { useState } from "react";
import type { Account } from "@services/xove-api-service";

/**
 * My accounts' edits: which one's dialog is open (or a new one's), which one asks before it goes.
 * Each done change is passed up at once.
 */
export function useAccountEdits(accounts: Account[], onChange: (accounts: Account[]) => void | Promise<void>) {
  const [open, setOpen] = useState<Account | "new" | null>(null);
  const [asking, setAsking] = useState<Account | null>(null);
  return {
    open,
    asking,
    add: () => setOpen("new"),
    change: (account: Account) => setOpen(account),
    ask: (account: Account) => setAsking(account),
    close: () => setOpen(null),
    keep: () => setAsking(null),
    put: (account: Account) => {
      const at = accounts.findIndex((a) => a.network === account.network);
      void onChange(at < 0 ? [...accounts, account] : accounts.map((a, i) => (i === at ? account : a)));
      setOpen(null);
    },
    remove: (account: Account) => {
      void onChange(accounts.filter((a) => a !== account));
      setAsking(null);
    },
  };
}
