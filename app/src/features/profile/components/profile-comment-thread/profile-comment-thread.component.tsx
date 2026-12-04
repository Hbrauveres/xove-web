import { ProfileComment } from "../profile-comment";
import { ProfileCommentBox } from "../profile-comment-box";
import styles from "./profile-comment-thread.component.module.css";
import type { ProfileCommentThreadProps } from "./types/profile-comment-thread.types";

/**
 * One comment and its replies, one level deep, joined by a line from its picture into theirs;
 * answering any of them opens the box under the thread.
 */
export function ProfileCommentThread({
  comment,
  replying,
  onReply,
  onDelete,
  onSendReply,
  onCloseReply,
}: ProfileCommentThreadProps) {
  return (
    <div className={`${styles.thread} ${comment.replies.length > 0 ? styles.threaded : ""}`}>
      <ProfileComment comment={comment} onReply={onReply} onDelete={() => onDelete(comment)} />
      {comment.replies.map((answer) => (
        <ProfileComment key={answer.code} comment={answer} reply onReply={onReply} onDelete={() => onDelete(answer)} />
      ))}
      {replying && (
        <div className={styles.replyBox}>
          <ProfileCommentBox placeholder={`Reply to ${comment.name}…`} onSend={onSendReply} onClose={onCloseReply} />
        </div>
      )}
    </div>
  );
}
