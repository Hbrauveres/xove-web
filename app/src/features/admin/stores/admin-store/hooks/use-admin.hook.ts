import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AdminStore } from "../admin.store";

/**
 * Admin's lists and actions, for this visit: a store of its own, loaded as the page opens, then
 * following the events.
 */
export function useAdmin() {
  const [store] = useState(() => new AdminStore());
  const state = useSyncExternalStore(store.subscribe, store.getState);
  useEffect(() => {
    void store.load();
    return store.follow();
  }, [store]);
  return useMemo(
    () => ({ ...state, ask: store.ask, approve: store.approve, decline: store.decline, remove: store.remove }),
    [state, store],
  );
}
