import { useMemo, useSyncExternalStore } from "react";
import { useIsAdmin } from "@shared/stores/auth-store";
import { adminViewStore } from "../admin-view.store";

/**
 * The admin view: `on` only for a signed-in admin who switched it on, so a member never sees an admin's
 * extras, whatever this browser holds; `set` switches it.
 */
export function useAdminView(): { on: boolean; set: (on: boolean) => void } {
  const admin = useIsAdmin();
  const chosen = useSyncExternalStore(adminViewStore.subscribe, adminViewStore.current);
  const on = admin && chosen;
  return useMemo(() => ({ on, set: adminViewStore.set }), [on]);
}
