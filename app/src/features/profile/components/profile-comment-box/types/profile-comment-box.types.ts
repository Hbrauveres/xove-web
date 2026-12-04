export interface ProfileCommentBoxProps {
  /** The hint inside it: "Write something to Marina…", "Reply to Gabriela…". */
  placeholder: string;
  /** Sends the words; answers null when sent, or why not (then the words stay). */
  onSend: (text: string) => Promise<string | null>;
  /** Escape, with nothing written: the box closes. */
  onClose: () => void;
}
