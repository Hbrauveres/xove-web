import type { ReactNode } from "react";
import type { MyProfile } from "@services/xove-api-service";
import type { PieceEdit } from "../../../types/my-profile.types";

export interface ProfileNamePieceProps {
  mine: MyProfile;
  /** My name as everyone sees it, with its previous names. */
  shown: ReactNode;
  edit: PieceEdit;
}
