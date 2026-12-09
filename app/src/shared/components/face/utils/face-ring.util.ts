import type { FaceRing } from "../types/face.types";

/** Ringed while live or heard talking (around the face unless asked inside); talking turns it green. */
export function faceRing(
  onAir: boolean | undefined,
  ring: "outside" | "inside" = "outside",
  talking: boolean | undefined = false,
): FaceRing {
  if (!onAir && !talking) return { look: null, "data-ring": undefined, "data-talking": undefined };
  return {
    look: ring === "inside" ? "onAirInside" : "onAir",
    "data-ring": ring,
    "data-talking": talking || undefined,
  };
}
