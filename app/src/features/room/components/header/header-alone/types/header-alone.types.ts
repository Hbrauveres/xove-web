import type { Me } from "@services/xove-api-service";

export interface HeaderAloneProps {
  /** Who's signed in: the screens alone are for members. */
  me: Me;
  onSignOut: () => void;
}
