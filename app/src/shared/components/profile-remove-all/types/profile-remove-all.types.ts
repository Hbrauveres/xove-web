export interface ProfileRemoveAllProps {
  /** Called once the question is answered with Remove all. */
  onRemoveAll: () => void;
}

/** Where the question stands: at rest, asking, or back from Cancel (focus goes back to "Remove all"). */
export type AskStep = "rest" | "asking" | "back";
