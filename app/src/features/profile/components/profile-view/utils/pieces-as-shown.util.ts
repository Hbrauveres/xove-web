import type { ReactNode } from "react";
import type { MyPieces } from "../types/profile-view.types";

/** The pieces as anyone sees them, with nothing to edit: someone's profile, or mine with no pieces given. */
export const piecesAsShown = (accounts: ReactNode): MyPieces => ({
  name: (shown) => shown,
  about: (shown) => shown,
  accounts,
  picture: null,
  banner: null,
});
