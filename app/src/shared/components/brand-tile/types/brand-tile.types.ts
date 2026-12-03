import type { Network } from "@services/xove-api-service";

export interface BrandTileProps {
  network: Network;
  /** sm: a profile's row of tiles; md: a list of accounts (the edit page, the add dialog). */
  size: "sm" | "md";
}
