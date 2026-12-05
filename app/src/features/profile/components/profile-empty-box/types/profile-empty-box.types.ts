export interface ProfileEmptyBoxProps {
  /** The section's name, when it's a section of its own (Find me on); none under the name (About). */
  title?: string | undefined;
  /** What goes there. */
  line: string;
  /** The pill's words: "Add an account". */
  add: string;
  onAdd: () => void;
}
