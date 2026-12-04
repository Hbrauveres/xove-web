import type { ReactNode } from "react";
import type { RouteRule } from "../../types/route-rule.types";

export type RouteGuardProps = { rule: RouteRule; children: ReactNode };
