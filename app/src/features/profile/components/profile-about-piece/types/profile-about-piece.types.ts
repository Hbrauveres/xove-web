import type { ReactNode } from "react";
import type { PieceEdit } from "../../../types/my-profile.types";

export interface ProfileAboutPieceProps {
  /** My About as everyone sees it; nothing when it's empty. */
  shown: ReactNode;
  edit: PieceEdit;
}
