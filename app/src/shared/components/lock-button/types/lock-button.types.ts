/** A small round lock that keeps one thing as it is, or lets it change. */
export interface LockButtonProps {
  /** What it keeps, for screen readers and its tooltip ("Keep colour 1's strength"). */
  label: string;
  locked: boolean;
  onToggle: () => void;
  /** The thing it keeps isn't in use: greyed, and can't be pressed. */
  disabled?: boolean | undefined;
  className?: string | undefined;
}
