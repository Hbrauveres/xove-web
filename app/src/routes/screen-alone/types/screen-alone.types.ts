import type { ReactNode } from "react";
import type { RouteRule } from "../../types/route-rule.types";

export interface ScreenAloneProps {
  /** Who the screen is for: it's guarded as any page. */
  rule: RouteRule;
  children: ReactNode;
}
