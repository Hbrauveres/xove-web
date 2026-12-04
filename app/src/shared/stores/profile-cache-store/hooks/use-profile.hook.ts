import { useEffect, useSyncExternalStore } from "react";
import type { PersonCode } from "@services/xove-api-service";
import { profileCacheStore } from "../profile-cache.store";

/** A member's profile by code, asked for once and kept for the visit. */
export function useProfile(code: PersonCode) {
  const entry = useSyncExternalStore(profileCacheStore.subscribe, () => profileCacheStore.entry(code));
  useEffect(() => {
    void profileCacheStore.load(code);
  }, [code]);
  return entry;
}
