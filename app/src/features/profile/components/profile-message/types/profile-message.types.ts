export interface ProfileMessageProps {
  /** Loading…, why it failed, or that no one has the code. */
  text: string;
  /** A heading, when it's what the screen shows (no one has this code). */
  heading?: boolean | undefined;
}
