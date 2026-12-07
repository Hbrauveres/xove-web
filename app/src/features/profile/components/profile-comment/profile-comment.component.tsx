import { PersonName } from "@shared/components/person-name";
import { Face } from "@shared/components/face";
import { hueOf } from "@shared/utils/person-colour.util";
import { COMMENT_FACE, REPLY_FACE } from "./constants/comment.constants";
import { commentTime } from "./utils/comment-time.util";
import styles from "./profile-comment.component.module.css";
import type { ProfileCommentProps } from "./types/profile-comment.types";

/**
 * One comment: who wrote it, when, its words (plain text, its line breaks kept), then Reply and,
 * for its author, the profile's owner and an admin, Delete.
 */
export function ProfileComment({ comment, reply = false, onReply, onDelete }: ProfileCommentProps) {
  return (
    <article className={`${styles.comment} ${reply ? styles.reply : ""}`} aria-label={`${comment.name}'s comment`}>
      <Face
        name={comment.name}
        hue={hueOf(comment.author)}
        photo={comment.picture}
        size={reply ? REPLY_FACE : COMMENT_FACE}
      />
      <div className={styles.body}>
        <div className={styles.who}>
          <PersonName name={comment.name} />
          <time className={styles.when} dateTime={comment.at}>
            {commentTime(comment.at)}
          </time>
        </div>
        <p className={styles.text}>{comment.text}</p>
        <div className={styles.acts}>
          {onReply && (
            <button type="button" className={styles.act} onClick={onReply}>
              Reply
            </button>
          )}
          {comment.canDelete && (
            <button type="button" className={styles.act} onClick={onDelete}>
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
