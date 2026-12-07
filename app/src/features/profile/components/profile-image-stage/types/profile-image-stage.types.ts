import type { KeyboardEvent, PointerEvent, ReactNode, Ref } from "react";
import type { ImageKind } from "@services/xove-api-service";

/** The photo's handlers and whether it moved, as the editor's photo hook gives them. */
interface StagePhoto {
  moved: boolean;
  onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => void;
}

export interface ProfileImageStageProps {
  kind: ImageKind;
  /** The photo's handlers; with none, there's no photo, and `empty` shows instead. */
  photo: StagePhoto | null;
  /** Where the photo is drawn. */
  canvas: Ref<HTMLCanvasElement>;
  /** What shows with no photo: the initial, or the colours. */
  empty?: ReactNode;
}
