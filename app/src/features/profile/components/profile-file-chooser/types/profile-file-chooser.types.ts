import type { Ref } from "react";

export interface ProfileFileChooserProps {
  /** Its name for assistive tech. */
  label: string;
  /** A file chosen; choosing the same one again chooses it again. */
  onChoose: (file: File) => void;
  /** To open it from a button: `ref.current.click()`. */
  ref: Ref<HTMLInputElement>;
}
