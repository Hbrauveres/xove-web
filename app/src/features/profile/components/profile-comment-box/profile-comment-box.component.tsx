import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Icon } from "@shared/components/icon";
import styles from "./profile-comment-box.component.module.css";
import type { ProfileCommentBoxProps } from "./types/profile-comment-box.types";

/**
 * The box to write a comment or a reply, with a round send button. It opens ready to
 * type; sent, it closes; refused, it says why and keeps the words. Escape closes it when empty.
 */
export function ProfileCommentBox({ placeholder, onSend, onClose }: ProfileCommentBoxProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();
  // It opens because I pressed to write: the words go straight in.
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => field.current?.focus(), []);
  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    const refused = await onSend(text);
    setSending(false);
    setError(refused);
    if (!refused) setText("");
  };
  // Escape is the box's, never the screen's: inside a layer it would close the whole profile and
  // lose the words. An empty box closes; one with words stays.
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    if (!text) onClose();
  };
  return (
    <div className={styles.wrap}>
      <div className={styles.box}>
        <textarea
          className={styles.text}
          aria-label={placeholder}
          placeholder={placeholder}
          value={text}
          rows={2}
          ref={field}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className={styles.send}
          aria-label="Send"
          disabled={!text.trim() || sending}
          onClick={() => void send()}
        >
          <Icon name="send" size={16} />
        </button>
      </div>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
