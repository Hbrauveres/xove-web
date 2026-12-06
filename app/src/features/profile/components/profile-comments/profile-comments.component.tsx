import { useMemo } from "react";
import { SoftCard } from "@shared/components/soft-card";
import { ProfileCommentBox } from "../profile-comment-box";
import { ProfileCommentDelete } from "../profile-comment-delete";
import { ProfileCommentThread } from "../profile-comment-thread";
import { ProfileCommentsActs } from "../profile-comments-acts";
import { useCommentViewer } from "./hooks/use-comment-viewer.hook";
import { useCommentsCard } from "./hooks/use-comments-card.hook";
import styles from "./profile-comments.component.module.css";
import type { ProfileCommentsProps } from "./types/profile-comments.types";
import { commentAsSeen } from "./utils/comment-as-seen.util";
import { commentsNote } from "./utils/comments-note.util";

/**
 * A profile's Comments card: the plain count, Leave a comment (which opens the box),
 * each comment with its replies, Reply and Delete; on my own, the "…" whose option turns them off
 * and on. Off, they're hidden from everyone, me included.
 */
export function ProfileComments({ code, ownerName, mine }: ProfileCommentsProps) {
  const card = useCommentsCard(code);
  const note = commentsNote(card.state, mine, card.writing);
  const placeholder = mine ? "Write something…" : `Write something to ${ownerName}…`;
  const viewer = useCommentViewer(mine);
  const comments = useMemo(() => card.shown?.comments.map((c) => commentAsSeen(c, viewer)), [card.shown, viewer]);

  return (
    <SoftCard
      title="Comments"
      aside={card.count > 0 && <span className={styles.count}>{card.count}</span>}
      action={
        <ProfileCommentsActs
          canTurn={mine && card.read}
          on={card.on}
          writing={card.writing}
          onTurn={() => void card.turn()}
          onWrite={card.write}
        />
      }
    >
      {card.error && (
        <p className={styles.note} role="alert">
          {card.error}
        </p>
      )}
      {note && <p className={styles.note}>{note}</p>}
      {card.writing && <ProfileCommentBox placeholder={placeholder} onSend={card.send} onClose={card.stopWriting} />}
      {comments && (
        <div className={styles.list}>
          {comments.map((comment) => (
            <ProfileCommentThread
              key={comment.code}
              comment={comment}
              replying={card.replyingTo?.code === comment.code}
              onReply={() => card.reply(comment)}
              onDelete={card.askDelete}
              onSendReply={(text) => card.sendReply(text, comment)}
              onCloseReply={card.stopReplying}
            />
          ))}
        </div>
      )}
      {card.deleting && (
        <ProfileCommentDelete
          replies={card.deleting.replies.length}
          onConfirm={() => void card.confirmDelete()}
          onCancel={card.cancelDelete}
        />
      )}
    </SoftCard>
  );
}
