import type { ScreenPlace } from "@shared/types/screen-state.types";

/** How long the popup takes to grow into the full screen, in ms. */
export const GROW_MS = 250;

/**
 * The grow from a popup's box to the layer's own: the layer starts moved and scaled
 * onto the popup and settles in place. Moves and scales only, so it costs the browser nothing but
 * compositing; none under reduced motion (the caller decides).
 */
export function growFrames(from: ScreenPlace, to: ScreenPlace): Keyframe[] {
  const scaleX = from.width / to.width;
  const scaleY = from.height / to.height;
  const x = from.left - to.left;
  const y = from.top - to.top;
  return [
    { transformOrigin: "top left", transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})`, opacity: 0.6 },
    { transformOrigin: "top left", transform: "none", opacity: 1 },
  ];
}
