import { useEffect, useState } from "react";
import { eventStream } from "@services/event-stream-service";
import { wholeName } from "../../../../utils/whole-name.util";
import { hueOf } from "@shared/utils/person-colour.util";
import { NO_NOTICES } from "../constants/comment-notices.constants";
import type { CommentNotices } from "../types/comment-notices.types";

/**
 * Someone left a comment or a reply on my profile (the API tells only me,
 * (`comment.added`), on the tab's event stream), in the room or on a screen alone.
 */
export function useCommentNotices(): CommentNotices {
  const [notices, setNotices] = useState<CommentNotices>(NO_NOTICES);
  useEffect(() => {
    const heard = eventStream.events$.subscribe((event) => {
      if (event.type !== "comment.added") return;
      const { by, name, picture, at, reply } = event.data;
      const when = Date.parse(at);
      const kind = reply ? "reply" : "comment";
      const id = `${kind}-${by}-${when}`;
      setNotices((now) =>
        now.events.some((e) => e.id === id)
          ? now
          : {
              events: [...now.events, { id, at: when, kind, actorId: by }],
              authors: [
                ...now.authors.filter((a) => a.id !== by),
                { id: by, name: wholeName(name, "Someone"), hue: hueOf(by), picture, online: false },
              ],
            },
      );
    });
    return () => heard.unsubscribe();
  }, []);
  return notices;
}
