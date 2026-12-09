export interface EntryPersonProps {
  /** Whose: their first letter is the initial. */
  name: string;
  /** Their code, written with its dash under the name. */
  code: string;
  /** Their photo, or null for the initial. */
  picture: string | null;
}
