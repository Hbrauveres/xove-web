import { OPAQUE, RGBA } from "../constants/image.constants";

/** Whether no pixel shows through: then the crop can travel as a JPEG. */
export function allOpaque(pixels: Uint8ClampedArray): boolean {
  for (let i = RGBA - 1; i < pixels.length; i += RGBA) if (pixels[i] !== OPAQUE) return false;
  return true;
}
