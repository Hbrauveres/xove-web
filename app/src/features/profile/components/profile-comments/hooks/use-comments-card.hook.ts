import { useState } from "react";
import type { ProfileComment } from "@services/xove-api-service";
import { useProfileComments } from "./use-profile-comments.hook";

/**
 * The Comments card's moments: writing a comment, answering one, asking to delete one, and what
 * went wrong last. One box open at a time: writing closes the reply box, and the other way round.
 */
export function useCommentsCard(code: string) {
  const comments = useProfileComments(code);
  const [writing, setWriting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ProfileComment | null>(null);
  const [deleting, setDeleting] = useState<ProfileComment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const on = comments.state.status === "ready" && comments.state.comments.on;
  // The comments to show: none while they're off, loading or unreachable.
  const shown = on && comments.state.status === "ready" ? comments.state.comments : null;
  /** Sends, then closes its box when it worked; answers why when it didn't. */
  const sent = async (refused: Promise<string | null>, close: () => void) => {
    const why = await refused;
    if (!why) close();
    return why;
  };

  return {
    state: comments.state,
    on,
    shown,
    /** The plain count beside the title; none while they're off. */
    count: shown?.count ?? 0,
    /** The switch shows on my own once they're read. */
    read: comments.state.status === "ready",
    writing,
    replyingTo,
    deleting,
    error,
    write: () => (setReplyingTo(null), setWriting(true)),
    stopWriting: () => setWriting(false),
    send: (text: string) => sent(comments.add(text), () => setWriting(false)),
    reply: (comment: ProfileComment) => (setWriting(false), setReplyingTo(comment)),
    stopReplying: () => setReplyingTo(null),
    sendReply: (text: string, to: ProfileComment) => sent(comments.add(text, to.code), () => setReplyingTo(null)),
    askDelete: setDeleting,
    cancelDelete: () => setDeleting(null),
    confirmDelete: async () => {
      setDeleting(null);
      if (deleting) setError(await comments.remove(deleting.code));
    },
    turn: async () => {
      setError(await comments.turn(!on));
      setWriting(false);
      setReplyingTo(null);
    },
  };
}
