import { useCallback, useEffect, useMemo, useState } from "react";
import { api, type ImageKind, type RecentImage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { failureText } from "../utils/failure-text.util";

/**
 * My recent images of one kind, newest first: read when an editor opens, and again after a change. Forgetting one
 * deletes it on the server at once, for good; a failure is said in the toast and the list stays.
 * `list` is null until it's read; a list that can't be read is empty. `opening` is the one in use when it was first
 * read, for the editor to open on.
 */
export function useRecentImages(kind: ImageKind) {
  const [list, setList] = useState<RecentImage[] | null>(null);
  const [opening, setOpening] = useState<RecentImage | null>(null);
  useEffect(() => {
    let current = true;
    api.myProfile
      .recentImages(kind)
      .then((read) => {
        if (!current) return;
        setList(read);
        setOpening(read.find((r) => r.inUse) ?? null);
      })
      .catch(() => current && setList([]));
    return () => {
      current = false;
    };
  }, [kind]);
  const refresh = useCallback(async () => {
    try {
      setList(await api.myProfile.recentImages(kind));
    } catch {
      setList((l) => l ?? []);
    }
  }, [kind]);
  const forget = useCallback(
    async (code: string) => {
      try {
        await api.myProfile.forgetImage(kind, code);
        setList((l) => (l ?? []).filter((r) => r.code !== code));
      } catch (e) {
        toastStore.show(failureText(e));
      }
    },
    [kind],
  );
  return useMemo(() => ({ list, opening, refresh, forget }), [list, opening, refresh, forget]);
}
