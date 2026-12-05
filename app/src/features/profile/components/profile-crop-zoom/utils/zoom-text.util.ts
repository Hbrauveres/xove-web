import { PERCENT } from "@shared/constants/math.constants";

/** The zoom as it's shown: 1 is 100%. */
export const zoomText = (zoom: number) => `${Math.round(zoom * PERCENT)}%`;
