export interface ProfileCommentsActsProps {
  /** On my own profile, once the comments are read: the "…" with the section's options shows. */
  canTurn: boolean;
  on: boolean;
  /** The box is open: Leave a comment hides. */
  writing: boolean;
  onTurn: () => void;
  onWrite: () => void;
}
