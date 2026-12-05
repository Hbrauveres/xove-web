import { useCallback, useMemo, useState } from "react";
import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { putting, removing } from "../utils/account-changes.util";

/**
 * My accounts' edits: which one's dialog is open (or a new one's), which one asks before it goes.
 * Each done change is passed up at once.
 */
export function useAccountEdits(onChange: (change: AccountsChange) => void | Promise<void>) {
  const [open, setOpen] = useState<Account | "new" | null>(null);
  const [asking, setAsking] = useState<Account | null>(null);
  const add = useCallback(() => setOpen("new"), []);
  const close = useCallback(() => setOpen(null), []);
  const keep = useCallback(() => setAsking(null), []);
  const put = useCallback(
    (account: Account) => {
      void onChange(putting(account));
      setOpen(null);
    },
    [onChange],
  );
  const remove = useCallback(
    (account: Account) => {
      void onChange(removing(account));
      setAsking(null);
    },
    [onChange],
  );
  return useMemo(
    () => ({ open, asking, add, change: setOpen, ask: setAsking, close, keep, put, remove }),
    [open, asking, add, close, keep, put, remove],
  );
}
