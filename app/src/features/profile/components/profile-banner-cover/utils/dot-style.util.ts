import type { CssVars } from "@shared/types/css-vars.types";
import type { Place } from "../../../types/banner-place.types";

/** A dot's place and colour, as its style: the stylesheet keeps it wholly on the cover. */
export const dotStyle = (place: Place, colour: string | undefined): CssVars => ({
  "--x": `${place.x}%`,
  "--y": `${place.y}%`,
  background: colour,
});
