import { useCallback, useMemo, useState } from "react";
import type { ProfileComment } from "@services/xove-api-service";
import { closeWhenSent } from "../utils/close-when-sent.util";
import type { CommentBoxesProps } from "../types/profile-comments.types";

/**
 * The Comments card's two boxes, one open at a time: writing a comment closes the reply box, and
 * the other way round; each closes once what it sent went through.
 */
export function useCommentBoxes({ add }: CommentBoxesProps) {
  const [writing, setWriting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ProfileComment | null>(null);

  const write = useCallback(() => {
    setReplyingTo(null);
    setWriting(true);
  }, []);
  const stopWriting = useCallback(() => setWriting(false), []);
  const send = useCallback((text: string) => closeWhenSent(add(text), () => setWriting(false)), [add]);
  const reply = useCallback((comment: ProfileComment) => {
    setWriting(false);
    setReplyingTo(comment);
  }, []);
  const stopReplying = useCallback(() => setReplyingTo(null), []);
  const sendReply = useCallback(
    (text: string, to: ProfileComment) => closeWhenSent(add(text, to.code), () => setReplyingTo(null)),
    [add],
  );
  const closeBoth = useCallback(() => {
    setWriting(false);
    setReplyingTo(null);
  }, []);

  return useMemo(
    () => ({ writing, replyingTo, write, stopWriting, send, reply, stopReplying, sendReply, closeBoth }),
    [writing, replyingTo, write, stopWriting, send, reply, stopReplying, sendReply, closeBoth],
  );
}
