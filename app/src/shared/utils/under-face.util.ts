import { SPOT_PLACES } from "../constants/banner-palette.constants";

/** A place on the banner (in %) the picture covers: its middle, near the bottom edge, where the face sits over it. */
export const underFace = ({ x, y }: { x: number; y: number }) =>
  x > SPOT_PLACES.face.across.from && x < SPOT_PLACES.face.across.to && y > SPOT_PLACES.face.below;
