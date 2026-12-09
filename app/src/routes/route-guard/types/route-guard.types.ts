import type { ReactNode } from "react";
import type { RouteRule } from "../../types/route-rule.types";

/** `rule`: who the page is for; the page itself, as its children. */
export type RouteGuardProps = { rule: RouteRule; children?: ReactNode };
