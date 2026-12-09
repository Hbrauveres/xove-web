/** The person an activity event is about, drawn as their face. */
export interface RowFace {
  name: string;
  /** Their own colour, behind their initial. */
  hue: number;
  /** Their picture; null for their initial. */
  photo: string | null;
}
