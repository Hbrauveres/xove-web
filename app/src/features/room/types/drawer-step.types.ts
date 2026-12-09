/**
 * Where the people drawer is in its motion: opening, the stage slides aside (`slide`), the empty drawer
 * unrolls from the top (`unroll`), its content fades in (`appear`), then it's `open`; folding, its content
 * fades out (`fade`), it rolls up (`rollUp`), the stage slides back (`return`), then it's `folded`.
 */
export type DrawerStep = "folded" | "slide" | "unroll" | "appear" | "open" | "fade" | "rollUp" | "return";

/** One step and how long it lasts, in ms. */
export interface TimedDrawerStep {
  step: DrawerStep;
  ms: number;
}
