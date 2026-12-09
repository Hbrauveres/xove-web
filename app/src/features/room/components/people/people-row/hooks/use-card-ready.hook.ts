import { useEffect, useState, useSyncExternalStore } from "react";
import type { PersonCode, Profile } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import type { CardReady } from "../types/card-ready.types";
import { picturesReady } from "../utils/pictures-ready.util";

/**
 * Whether someone's card can be drawn whole: once asked, their profile is fetched (kept for the visit) and
 * its picture and banner decoded. Ready once the profile is there with its pictures, or once it's known
 * there's none (no one's, or it failed: the card then says so). The card is drawn from the entry given here,
 * so it never asks again (a failure retried would change its size once it has grown).
 */
export function useCardReady(code: PersonCode, asked: boolean): CardReady {
  const entry = useSyncExternalStore(profileCacheStore.subscribe, () => profileCacheStore.entry(code));
  const [decoded, setDecoded] = useState<Profile | null>(null);
  useEffect(() => {
    if (asked) void profileCacheStore.load(code);
  }, [asked, code]);
  const profile = entry.status === "ready" ? entry.profile : null;
  useEffect(() => {
    if (!asked || !profile) return;
    let current = true;
    void picturesReady([profile.picture, profile.banner]).then(() => current && setDecoded(profile));
    return () => {
      current = false;
    };
  }, [asked, profile]);
  if (entry.status === "loading") return { entry, ready: false };
  return { entry, ready: entry.status !== "ready" || decoded === entry.profile };
}
