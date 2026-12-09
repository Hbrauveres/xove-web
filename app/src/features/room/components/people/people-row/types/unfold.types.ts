/** A person's place in the list: their row, or their profile card. */
export type Shape = "row" | "card";

/**
 * Where a change of shape is: fading out, waiting blank for the card's whole profile (opening only), gliding
 * to the new height, fading in, or still.
 */
export type UnfoldPhase = "out" | "wait" | "glide" | "in" | "idle";

/** What's on screen: which shape, and the step it's at. */
export interface Unfold {
  shown: Shape;
  phase: UnfoldPhase;
}

/** One step: the phase, the shape on screen during it, and how long it lasts. */
export interface UnfoldStep extends Unfold {
  ms: number;
}
