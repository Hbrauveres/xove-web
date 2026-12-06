import { useMemo, useSyncExternalStore } from "react";
import { useIsAdmin } from "@shared/stores/auth-store";
import { adminViewStore } from "../admin-view.store";
import type { AdminView } from "../types/admin-view.types";

/**
 * The admin view: `on` only for a signed-in admin who switched it on, so a member never sees an admin's
 * extras, whatever this browser holds; `chosen`, where the switch stands; `set` switches it.
 */
export function useAdminView(): AdminView {
  const admin = useIsAdmin();
  const chosen = useSyncExternalStore(adminViewStore.subscribe, adminViewStore.current);
  const on = admin && chosen;
  return useMemo(() => ({ on, chosen, set: adminViewStore.set }), [on, chosen]);
}
