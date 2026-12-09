import type { ImageKind } from "@services/xove-api-service";
import type { ReactNode } from "react";

export interface ProfileSetUpTileProps {
  /** Which: the picture or the banner. */
  kind: ImageKind;
  /** Its name: Picture or Banner. */
  label: string;
  /** What it holds now ("Just your initial", "Your colours"…). */
  words: string;
  /** Changed from what it starts as: a solid edge instead of a dashed one. */
  set: boolean;
  /** Its small preview. */
  thumb: ReactNode;
  onOpen: () => void;
}
