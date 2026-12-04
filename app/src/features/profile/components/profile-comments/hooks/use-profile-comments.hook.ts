import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, apiErrorMessage, type PersonCode, type ProfileComments } from "@services/xove-api-service";
import { eventStream } from "@services/event-stream-service";
import { COMMENTS_LOADING, COMMENTS_UNREACHABLE } from "../constants/profile-comments.constants";
import type { CommentsCall, CommentsState, HeardComments } from "../types/profile-comments.types";

/**
 * A profile's comments: read when the card opens, and again whenever the tab's event stream says
 * they changed (someone added or deleted one, the owner turned them off or on). Each act answers
 * null when it worked, or why it didn't.
 */
export function useProfileComments(code: PersonCode) {
  const [heard, setHeard] = useState<HeardComments>({ code, status: "loading" });
  // Until the new profile's answer comes, another profile's reads as loading.
  const state: CommentsState = heard.code === code ? heard : COMMENTS_LOADING;
  // Only the newest answer counts: an older one, for another profile or before a change, is dropped.
  const asked = useRef(0);
  const show = useCallback(
    (asking: number, comments: ProfileComments) => {
      if (asking === asked.current) setHeard({ code, status: "ready", comments });
    },
    [code],
  );

  const load = useCallback(async () => {
    const asking = ++asked.current;
    try {
      show(asking, await api.comments.of(code));
    } catch (e) {
      if (asking === asked.current)
        setHeard((now) =>
          now.code === code && now.status === "ready"
            ? now
            : { code, status: "failed", message: apiErrorMessage(e, COMMENTS_UNREACHABLE) },
        );
    }
  }, [code, show]);

  useEffect(() => {
    void load();
    const changes = eventStream.events$.subscribe((event) => {
      if (event.type === "comments.changed" && event.data.code === code) void load();
    });
    return () => changes.unsubscribe();
  }, [code, load]);

  const act = useCallback(
    async (call: CommentsCall): Promise<string | null> => {
      const asking = ++asked.current;
      try {
        show(asking, await call());
        return null;
      } catch (e) {
        return apiErrorMessage(e, COMMENTS_UNREACHABLE);
      }
    },
    [show],
  );
  const add = useCallback(
    (text: string, replyTo?: string) => act(() => api.comments.add(code, text, replyTo)),
    [act, code],
  );
  const remove = useCallback(
    (comment: string) =>
      act(async () => {
        await api.comments.remove(comment);
        return api.comments.of(code);
      }),
    [act, code],
  );
  const turn = useCallback((on: boolean) => act(() => api.comments.turn(on)), [act]);

  return useMemo(() => ({ state, add, remove, turn }), [state, add, remove, turn]);
}
